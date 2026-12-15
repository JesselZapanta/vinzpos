<?php

use App\Actions\GenerateDocumentNumber;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

test('document numbers increment independently per type and period', function () {
    $generator = app(GenerateDocumentNumber::class);

    expect($generator->nextNumber('INV', '20261212'))->toBe(1)
        ->and($generator->nextNumber('INV', '20261212'))->toBe(2)
        ->and($generator->nextNumber('RET', '20261212'))->toBe(1)
        ->and($generator->nextNumber('INV', '20261213'))->toBe(1);
});
