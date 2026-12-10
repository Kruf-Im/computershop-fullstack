using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using ComputerShop.Core.DTOs;
using ComputerShop.Core.Enums;
using ComputerShop.Core.Exceptions;
using ComputerShop.Core.Interfaces;
using ComputerShop.Core.Models;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using Microsoft.IdentityModel.Tokens;

namespace ComputerShop.Infrastructure.Services;

public class AuthService : IAuthService
{
    private readonly IAuthRepository _repository;
    private readonly IConfiguration _configuration;
    private readonly ILogger<AuthService> _logger;
    
    public AuthService(IAuthRepository repository, IConfiguration configuration,  ILogger<AuthService> logger)
    {
        _repository = repository;
        _configuration = configuration;
        _logger = logger;
    }
    
    public async Task<UserResponseDto> LoginAsync(UserLoginDTO loginDTO)
    {
        User? user = null;
        if (!string.IsNullOrEmpty(loginDTO.Email))
        {
            user = await _repository.GetByEmailAsync(loginDTO.Email);
        }
        else if (!string.IsNullOrEmpty(loginDTO.Phonenumber))
        {
            user = await _repository.GetByPhoneAsync(loginDTO.Phonenumber);
        }
        if (user == null || !BCrypt.Net.BCrypt.Verify(loginDTO.Password, user.PasswordHash))
        {
            throw new IncorrectCredentialsException("Incorrect username or password");
        }
        string token = CreateToken(user);
        _logger.LogInformation("User {UserId} logged in", user.Id);
        return new UserResponseDto
        {
            Email = user.Email,
            Name = user.Name,
            Surname = user.Surname,
            PhoneNumber = user.PhoneNumber,
            Patronymic = user.Patronymic,
            Token = token
        };
    }

    public async Task<UserResponseDto> RegisterAsync(UserRegisterDTO registerDTO)
    {
        if (await _repository.GetByEmailAsync(registerDTO.Email) != null)
            throw new ConflictException("Email taken");
        if (await _repository.GetByPhoneAsync(registerDTO.PhoneNumber) != null)
            throw new ConflictException("Phone number taken");
        
        string passwordHashed = BCrypt.Net.BCrypt.HashPassword(registerDTO.Password);
        var user = new User
        {
            Name = registerDTO.Name,
            Surname = registerDTO.Surname,
            Patronymic = registerDTO.Patronymic,
            Email = registerDTO.Email,
            PhoneNumber = registerDTO.PhoneNumber,
            PasswordHash = passwordHashed,
            Role = UserRole.Customer,
            CreatedAt = DateTime.UtcNow
        };
        await _repository.CreateAsync(user);
        _logger.LogInformation("User {UserId} registered", user.Id);
        var token = CreateToken(user);
        return new UserResponseDto
        {
            Name = user.Name,
            Surname = user.Surname,
            Patronymic = user.Patronymic,
            Email = user.Email,
            PhoneNumber = user.PhoneNumber,
            Token = token
        };
    }

    private string CreateToken(User user)
    {
        var claims = new Claim[]
        {
            new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
            new Claim(ClaimTypes.Email, user.Email),
            new Claim(ClaimTypes.Role, user.Role.ToString()),
        };
        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_configuration.GetSection("Jwt:Key").Value));
        var credentials = new SigningCredentials(key, SecurityAlgorithms.HmacSha256Signature);
        var tokenDescriptor = new SecurityTokenDescriptor
        {
            Issuer = _configuration.GetSection("Jwt:Issuer").Value,
            Audience = _configuration.GetSection("Jwt:Audience").Value,
            Subject = new ClaimsIdentity(claims),
            Expires = DateTime.UtcNow.AddDays(1),
            SigningCredentials = credentials
        };
        var tokenHandler = new JwtSecurityTokenHandler();
        var token = tokenHandler.CreateToken(tokenDescriptor);
        return tokenHandler.WriteToken(token);
    }
}