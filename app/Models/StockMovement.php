<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class StockMovement extends Model
{
    protected $fillable = [
        'batch_id',
        'user_id',
        'type',
        'quantity',
        'sale_item_id',
        'service_job_item_id',
        'reference_type',
        'reference_id',
        'notes',
        'occurred_at',
    ];

    /**
     * @return BelongsTo<StockBatch, $this>
     */
    public function batch(): BelongsTo
    {
        return $this->belongsTo(StockBatch::class, 'batch_id');
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * @return BelongsTo<SaleItem, $this>
     */
    public function saleItem(): BelongsTo
    {
        return $this->belongsTo(SaleItem::class);
    }

    /**
     * @return BelongsTo<ServiceJobItem, $this>
     */
    public function serviceJobItem(): BelongsTo
    {
        return $this->belongsTo(ServiceJobItem::class);
    }
}
