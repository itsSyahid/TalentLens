<?php

namespace App;

use Illuminate\Mail\Mailable;

class Invite extends Mailable
{
    public function __construct(public string $workspace) {}

    public function build()
    {
        return $this->subject('TalentLens workspace invitation')->html('<p>You have been invited to '.e($this->workspace).'. Sign in or register with this email address to access your workspace.</p><a href="'.e(url('/')).'">Open TalentLens</a>');
    }
}
