<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * @property int $id
 * @property int $service_invoice_id
 * @property int|null $service_job_item_id
 * @property string|null $description
 * @property int $quantity
 * @property float|string $unit_price
 * @property float|string $discount_amount
 */
class ServiceInvoiceItem extends Model
{
    protected $fillable = [
        'service_invoice_id',
        'service_job_item_id',
        'description',
        'quantity',
        'unit_price',
        'discount_amount',
    ];

    /**
     * @var list<string>
     */
    protected $appends = ['line_total'];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'quantity' => 'integer',
            'unit_price' => 'decimal:2',
            'discount_amount' => 'decimal:2',
        ];
    }

    public function getLineTotalAttribute(): float
    {
        return round(
            ($this->quantity * (float) $this->unit_price)
                - (float) $this->discount_amount,
            2,
        );
    }

    /**
     * @return BelongsTo<ServiceInvoice, $this>
     */
    public function invoice(): BelongsTo
    {
        return $this->belongsTo(ServiceInvoice::class, 'service_invoice_id');
    }

    /**
     * @return BelongsTo<ServiceJobItem, $this>
     */
    public function jobItem(): BelongsTo
    {
        return $this->belongsTo(ServiceJobItem::class, 'service_job_item_id');
    }
}
