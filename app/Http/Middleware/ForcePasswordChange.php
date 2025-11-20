<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class ForcePasswordChange
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if ($user && $user->must_change_password) {
            $routeName = $request->route()?->getName();

            // Permitir acesso apenas às rotas de troca de senha e logout
            $allowedRoutes = [
                'password.change.form',
                'password.change.update',
                'logout',
            ];

            if (! in_array($routeName, $allowedRoutes, true)) {
                return redirect()->route('password.change.form');
            }
        }

        return $next($request);
    }
}
