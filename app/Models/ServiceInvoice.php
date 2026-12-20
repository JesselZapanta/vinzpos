<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property string $invoice_number
 * @property int $service_job_id
 * @property int $cashier_id
 * @property string $status
 * @property Carbon $billed_at
 * @property Carbon|null $voided_at
 * @property int|null $voided_by
 * @property string|null $notes
 */
class ServiceInvoice extends Model
{
    protected $fillable = [
        'invoice_number',
        'service_job_id',
        'cashier_id',
        'status',
        'billed_at',
        'voided_at',
        'voided_by',
        'notes',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'billed_at' => 'datetime',
            'voided_at' => 'datetime',
        ];
    }

    /**
     * @return BelongsTo<ServiceJob, $this>
     */
    public function serviceJob(): BelongsTo
    {
        return $this->belongsTo(ServiceJob::class);
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function cashier(): BelongsTo
    {
        return $this->belongsTo(User::class, 'cashier_id');
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function voidedByUser(): BelongsTo
    {
        return $this->belongsTo(User::class, 'voided_by');
    }

    /**
     * @return HasMany<ServiceInvoiceItem, $this>
     */
    public function items(): HasMany
    {
        return $this->hasMany(ServiceInvoiceItem::class)->orderBy('id');
    }
}
