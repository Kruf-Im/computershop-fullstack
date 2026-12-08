namespace ComputerShop.Core.Exceptions;

public sealed class IncorrectCredentialsException(string message) : Exception(message);