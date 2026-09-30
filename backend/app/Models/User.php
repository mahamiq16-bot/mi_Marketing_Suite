<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    // HasApiTokens lets the user log in with tokens (Sanctum)
    use HasApiTokens, HasFactory, Notifiable;

    // Only these columns can be saved from user input
    protected $fillable = [
        'name',
        'email',
        'password',
    ];

    // Never send these fields back in a JSON response
    protected $hidden = [
        'password',
        'remember_token',
    ];

    // Laravel hashes the password automatically when it is saved
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    // One user has many business profiles
    public function businessProfiles()
    {
        return $this->hasMany(BusinessProfile::class);
    }

    // One user has many generated results (their history)
    public function generatedContents()
    {
        return $this->hasMany(GeneratedContent::class);
    }
}
