<?php

namespace App\Actions;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Intervention\Image\Drivers\Gd\Driver;
use Intervention\Image\ImageManager;

class StoreWebpImage
{
    public function handle(UploadedFile $file, string $directory, int $quality = 85): string
    {
        $path = trim($directory, '/').'/'.Str::uuid().'.webp';

        $encoded = (new ImageManager(new Driver))
            ->read($file)
            ->toWebp($quality);

        Storage::disk('public')->put($path, $encoded->toString());

        return $path;
    }

    public function delete(?string $path): void
    {
        if (! is_string($path) || $path === '') {
            return;
        }

        Storage::disk('public')->delete($path);
    }
}
