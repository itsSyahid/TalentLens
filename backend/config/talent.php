<?php

return ['admin' => env('ADMIN_EMAIL'), 'ai' => env('OPENAI_API_KEY'), 'model' => env('OPENAI_MODEL', 'gpt-4.1-mini'), 'days' => (int) env('RETENTION_DAYS', 365)];
