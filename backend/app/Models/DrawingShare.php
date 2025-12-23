<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class DrawingShare extends Model
{
    use HasFactory;

    public $timestamps = false;

    protected $fillable = [
        'drawing_id',
        'user_id',
        'platform',
        'ip_address',
        'shared_at',
    ];

    protected function casts(): array
    {
        return [
            'shared_at' => 'datetime',
        ];
    }

    /**
     * Get the drawing.
     */
    public function drawing()
    {
        return $this->belongsTo(Drawing::class);
    }

    /**
     * Get the user.
     */
    public function user()
    {
        return $this->belongsTo(User::class);
    }
}

