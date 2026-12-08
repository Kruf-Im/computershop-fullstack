namespace ComputerShop.Core.Exceptions;

public class OutOfStockException(string message) : Exception(message){}