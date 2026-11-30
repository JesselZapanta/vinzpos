<?php

namespace App\Actions;

class GenerateProductCodes
{
    public function __construct(public GenerateDocumentNumber $sequences) {}

    /**
     * Generate the next product SKU.
     */
    public function sku(): string
    {
        return 'PRD-'.str_pad((string) $this->sequences->nextNumber('SKU'), 5, '0', STR_PAD_LEFT);
    }

    /**
     * Generate the next product barcode.
     */
    public function barcode(): string
    {
        return '88'.str_pad((string) $this->sequences->nextNumber('BARCODE'), 11, '0', STR_PAD_LEFT);
    }
}
