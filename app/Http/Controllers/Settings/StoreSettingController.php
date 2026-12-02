<?php

namespace App\Http\Controllers\Settings;

use App\Http\Controllers\Controller;
use App\Http\Requests\Settings\StoreSettingUpdateRequest;
use App\Models\StoreSetting;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class StoreSettingController extends Controller
{
    /**
     * Show the store settings page.
     */
    public function edit(): Response
    {
        return Inertia::render('settings/store', [
            'storeSetting' => StoreSetting::first() ?? new StoreSetting([
                'store_name' => 'Vinz Computer Store',
                'country' => 'Philippines',
                'currency' => 'PHP',
                'tax_rate' => 12.00,
                'prices_include_tax' => true,
                'invoice_prefix' => 'INV',
                'return_prefix' => 'RET',
            ]),
        ]);
    }

    /**
     * Update the store settings.
     */
    public function update(StoreSettingUpdateRequest $request): RedirectResponse
    {
        StoreSetting::updateOrCreate(
            ['id' => 1],
            array_merge($request->validated(), [
                'prices_include_tax' => $request->boolean('prices_include_tax'),
            ]),
        );

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Store settings updated.')]);

        return to_route('store.edit');
    }
}
