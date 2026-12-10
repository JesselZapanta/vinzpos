<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\Storage;

class Brand extends Model
{
    protected $appends = ['photo_url'];

    protected $fillable = [
        'name',
        'description',
        'photo',
        'status',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'status' => 'boolean',
        ];
    }

    public function getPhotoUrlAttribute(): ?string
    {
        $photo = $this->getAttribute('photo');

        if (! is_string($photo) || $photo === '') {
            return null;
        }

        return Storage::disk('public')->url($photo);
    }

    /**
     * @return HasMany<Product, $this>
     */
    public function products(): HasMany
    {
        return $this->hasMany(Product::class);
    }
}
