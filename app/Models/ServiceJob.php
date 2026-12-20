<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property string $job_number
 * @property int $customer_id
 * @property int $service_type_id
 * @property string $title
 * @property string|null $description
 * @property string|null $notes
 * @property string $priority
 * @property string $status
 * @property Carbon|null $scheduled_at
 * @property int $created_by
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
class ServiceJob extends Model
{
    public const STATUSES = [
        'pending',
        'scheduled',
        'in_progress',
        'waiting_for_parts',
        'completed',
        'cancelled',
    ];

    public const PRIORITIES = [
        'low',
        'normal',
        'high',
        'urgent',
    ];

    public const OPEN_STATUSES = [
        'pending',
        'scheduled',
        'in_progress',
        'waiting_for_parts',
    ];

    public const TECHNICIAN_STATUSES = [
        'in_progress',
        'waiting_for_parts',
        'completed',
    ];

    protected $fillable = [
        'job_number',
        'customer_id',
        'service_type_id',
        'title',
        'description',
        'notes',
        'priority',
        'status',
        'scheduled_at',
        'created_by',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'scheduled_at' => 'datetime',
        ];
    }

    /**
     * @return BelongsTo<Customer, $this>
     */
    public function customer(): BelongsTo
    {
        return $this->belongsTo(Customer::class);
    }

    /**
     * @return BelongsTo<ServiceType, $this>
     */
    public function serviceType(): BelongsTo
    {
        return $this->belongsTo(ServiceType::class);
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    /**
     * @return HasMany<ServiceJobItem, $this>
     */
    public function items(): HasMany
    {
        return $this->hasMany(ServiceJobItem::class)
            ->where('quantity', '>', 0)
            ->orderBy('id');
    }

    /**
     * @return HasMany<ServiceInvoice, $this>
     */
    public function invoices(): HasMany
    {
        return $this->hasMany(ServiceInvoice::class);
    }

    /**
     * @return HasMany<ServiceJobAssignment, $this>
     */
    public function assignments(): HasMany
    {
        return $this->hasMany(ServiceJobAssignment::class)
            ->orderByDesc('assigned_at')
            ->orderByDesc('id');
    }

    /**
     * @return HasMany<ServiceJobAssignment, $this>
     */
    public function activeAssignments(): HasMany
    {
        return $this->hasMany(ServiceJobAssignment::class)
            ->whereNull('released_at');
    }

    /**
     * @return HasOne<ServiceJobAssignment, $this>
     */
    public function latestAssignment(): HasOne
    {
        return $this->hasOne(ServiceJobAssignment::class)->latestOfMany('id');
    }

    /**
     * @param  Builder<ServiceJob>  $query
     * @return Builder<ServiceJob>
     */
    public function scopeAssignedTo(Builder $query, int $technicianId): Builder
    {
        return $query->whereHas('activeAssignments', function (Builder $query) use ($technicianId): void {
            $query->where('technician_id', $technicianId);
        });
    }

    /**
     * Jobs the technician may edit: assigned to them or not assigned to anyone.
     *
     * @param  Builder<ServiceJob>  $query
     * @return Builder<ServiceJob>
     */
    public function scopeEditableBy(Builder $query, int $technicianId): Builder
    {
        return $query->where(function (Builder $query) use ($technicianId): void {
            $query->assignedTo($technicianId)
                ->orWhereDoesntHave('activeAssignments');
        });
    }

    public function isCurrentlyAssignedTo(int $technicianId): bool
    {
        return $this->activeAssignments()
            ->where('technician_id', $technicianId)
            ->exists();
    }
}
