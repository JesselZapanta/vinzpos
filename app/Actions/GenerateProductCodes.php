<?php

namespace App\Actions;

use Illuminate\Support\Facades\DB;

class GenerateProductCodes
{
    /**
     * Generate the next product SKU.
     */
    public function sku(): string
    {
        return 'PRD-'.str_pad((string) $this->nextNumber('SKU'), 5, '0', STR_PAD_LEFT);
    }

    /**
     * Generate the next product barcode.
     */
    public function barcode(): string
    {
        return '88'.str_pad((string) $this->nextNumber('BARCODE'), 11, '0', STR_PAD_LEFT);
    }

    /**
     * Get the next number in the sequence for the given document type.
     */
    private function nextNumber(string $documentType): int
    {
        $period = now()->format('Y');

        DB::table('document_sequences')->insertOrIgnore([
            'document_type' => $documentType,
            'period' => $period,
            'last_number' => 0,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return DB::transaction(function () use ($documentType, $period): int {
            $sequence = DB::table('document_sequences')
                ->where('document_type', $documentType)
                ->where('period', $period)
                ->lockForUpdate()
                ->first();

            $number = $sequence->last_number + 1;

            DB::table('document_sequences')
                ->where('id', $sequence->id)
                ->update([
                    'last_number' => $number,
                    'updated_at' => now(),
                ]);

            return $number;
        });
    }
}
