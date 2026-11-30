<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class StoreSetting extends Model
{
    protected $fillable = [
        'store_name',
        'address_line1',
        'address_line2',
        'city',
        'province',
        'postal_code',
        'country',
        'phone',
        'email',
        'tin',
        'currency',
        'tax_rate',
        'prices_include_tax',
        'receipt_footer',
        'invoice_prefix',
        'return_prefix',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'tax_rate' => 'decimal:2',
            'prices_include_tax' => 'boolean',
        ];
    }
}
