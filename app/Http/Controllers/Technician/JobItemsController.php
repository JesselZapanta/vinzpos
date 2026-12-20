<?php

namespace App\Http\Controllers\Technician;

use App\Actions\StockLedger;
use App\Http\Controllers\Controller;
use App\Http\Requests\Technician\StoreServiceJobItemRequest;
use App\Http\Requests\Technician\UpdateServiceJobItemRequest;
use App\Models\Product;
use App\Models\ServiceJob;
use App\Models\ServiceJobItem;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class JobItemsController extends Controller
{
    public function __construct(public StockLedger $stockLedger) {}

    public function searchProducts(Request $request): JsonResponse
    {
        $search = trim((string) $request->input('search', ''));

        if ($search === '') {
            return response()->json(['products' => []]);
        }

        $products = Product::query()
            ->where('status', true)
            ->where(function ($query) use ($search): void {
                $query->where('name', 'like', "%{$search}%")
                    ->orWhere('sku', 'like', "%{$search}%")
                    ->orWhere('barcode', 'like', "%{$search}%");
            })
            ->orderBy('name')
            ->limit(2)
            ->get(['id', 'name', 'sku', 'barcode', 'unit', 'selling_price']);

        $results = $products->map(fn (Product $product): array => [
            'id' => $product->id,
            'name' => $product->name,
            'sku' => $product->sku,
            'barcode' => $product->barcode,
            'unit' => $product->unit,
            'selling_price' => (float) $product->selling_price,
            'on_hand' => $this->stockLedger->onHand((int) $product->id),
        ])->values();

        return response()->json(['products' => $results]);
    }

    public function store(string $id, StoreServiceJobItemRequest $request): JsonResponse
    {
        $job = $this->editableJob((int) Auth::id(), $id);
        abort_if(
            in_array($job->status, ['completed', 'cancelled'], true),
            400,
            'Items cannot be changed on completed or cancelled jobs.',
        );

        $data = $request->validated();
        $product = Product::query()
            ->whereKey((int) $data['product_id'])
            ->where('status', true)
            ->first();

        if (! $product) {
            throw ValidationException::withMessages([
                'product_id' => 'Choose an active product.',
            ]);
        }

        /** @var User $user */
        $user = Auth::user();

        DB::transaction(function () use ($job, $product, $data, $user): void {
            $item = ServiceJobItem::query()
                ->where('service_job_id', $job->id)
                ->where('product_id', $product->id)
                ->lockForUpdate()
                ->first();

            if (! $item) {
                $item = ServiceJobItem::create([
                    'service_job_id' => $job->id,
                    'product_id' => $product->id,
                    'quantity' => 0,
                    'created_by' => $user->id,
                ]);
            }

            $this->stockLedger->consumeForJobItem(
                $product,
                (int) $data['quantity'],
                $item,
                $user,
                'Used on '.$job->job_number,
            );

            $item->increment('quantity', (int) $data['quantity']);
        });

        return response()->json([
            'message' => 'Item added to job',
            'job' => $this->jobPayload($job),
        ]);
    }

    public function update(
        string $id,
        string $itemId,
        UpdateServiceJobItemRequest $request,
    ): JsonResponse {
        $job = $this->editableJob((int) Auth::id(), $id);
        abort_if(
            in_array($job->status, ['completed', 'cancelled'], true),
            400,
            'Items cannot be changed on completed or cancelled jobs.',
        );

        $item = ServiceJobItem::query()
            ->where('service_job_id', $job->id)
            ->findOrFail($itemId);
        $newQuantity = (int) $request->validated('quantity');
        $currentQuantity = (int) $item->quantity;

        if ($newQuantity !== $currentQuantity) {
            /** @var User $user */
            $user = Auth::user();

            DB::transaction(function () use ($job, $item, $newQuantity, $currentQuantity, $user): void {
                $delta = $newQuantity - $currentQuantity;

                if ($delta > 0) {
                    $product = Product::query()->findOrFail($item->product_id);
                    $this->stockLedger->consumeForJobItem(
                        $product,
                        $delta,
                        $item,
                        $user,
                        'Used on '.$job->job_number,
                    );
                } elseif ($delta < 0) {
                    $this->stockLedger->restoreForJobItem(
                        $item,
                        abs($delta),
                        $user,
                        'Returned from '.$job->job_number,
                    );
                }

                $item->update(['quantity' => $newQuantity]);
            });
        }

        return response()->json([
            'message' => 'Job item updated',
            'job' => $this->jobPayload($job),
        ]);
    }

    public function destroy(string $id, string $itemId): JsonResponse
    {
        $job = $this->editableJob((int) Auth::id(), $id);
        abort_if(
            in_array($job->status, ['completed', 'cancelled'], true),
            400,
            'Items cannot be changed on completed or cancelled jobs.',
        );

        $item = ServiceJobItem::query()
            ->where('service_job_id', $job->id)
            ->findOrFail($itemId);
        $quantity = (int) $item->quantity;

        if ($quantity > 0) {
            /** @var User $user */
            $user = Auth::user();

            DB::transaction(function () use ($item, $quantity, $user, $job): void {
                $this->stockLedger->restoreForJobItem(
                    $item,
                    $quantity,
                    $user,
                    'Returned from '.$job->job_number,
                );

                $item->update(['quantity' => 0]);
            });
        }

        return response()->json([
            'message' => 'Item removed from job',
            'job' => $this->jobPayload($job),
        ]);
    }

    private function editableJob(int $technicianId, string $id): ServiceJob
    {
        return ServiceJob::query()
            ->editableBy($technicianId)
            ->findOrFail($id);
    }

    private function jobPayload(ServiceJob $job): ServiceJob
    {
        return $job->fresh([
            'items.product:id,name,sku,unit,selling_price',
        ]);
    }
}
