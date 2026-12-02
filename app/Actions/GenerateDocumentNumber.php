<?php

namespace App\Actions;

use Illuminate\Support\Facades\DB;

class GenerateDocumentNumber
{
    /**
     * Get the next sequence number for the given document type and period.
     */
    public function nextNumber(string $documentType, ?string $period = null): int
    {
        $period ??= now()->format('Y');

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
