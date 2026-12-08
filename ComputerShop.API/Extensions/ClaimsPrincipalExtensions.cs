using System.Security.Claims;
using ComputerShop.Core.Exceptions;

namespace ComputerShop.API.Extensions;

public static class ClaimsPrincipalExtensions
{
    public static int GetUserId(this ClaimsPrincipal user)
    {
        var value = user.FindFirstValue(ClaimTypes.NameIdentifier);
        if (!int.TryParse(value, out var userId))
            throw new UnauthorizedException("User identifier is missing or invalid");
        return userId;
    }
}