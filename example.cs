using System;
using System.Linq;
using Xunit; // optional if using xUnit for unit tests

public static class SwedishPersonalNumberValidator
{
    public static bool IsValid(string pnr)
    {
        if (string.IsNullOrWhiteSpace(pnr)) return false;

        var digits = new string(pnr.Where(char.IsDigit).ToArray());
        if (digits.Length < 6) return false;

        var separator = pnr.Contains("+") ? "+" : "-";
        var currentYear = DateTime.Now.Year;

        int year = int.Parse(digits.Substring(0, 2));
        int month = int.Parse(digits.Substring(2, 2));
        int day = int.Parse(digits.Substring(4, 2));

        // Determine full year
        int fullYear = currentYear - (currentYear % 100) + year;
        if (separator == "+") fullYear -= 100;
        else if (fullYear > currentYear) fullYear -= 100;

        try
        {
            _ = new DateTime(fullYear, month, day);
        }
        catch
        {
            return false;
        }

        if (digits.Length == 6) return true;
        if (digits.Length == 10)
        {
            var lastTen = digits[^10..];
            return LuhnCheck(lastTen);
        }

        return false;
    }

    private static bool LuhnCheck(string num)
    {
        int sum = 0;
        bool alternate = false;
        for (int i = num.Length - 1; i >= 0; i--)
        {
            int n = int.Parse(num[i].ToString());
            if (alternate)
            {
                n *= 2;
                if (n > 9) n -= 9;
            }
            sum += n;
            alternate = !alternate;
        }
        return sum % 10 == 0;
    }
}

// --- Example unit tests ---
public class SwedishPersonalNumberValidatorTests
{
    [Theory]
    [InlineData("850709", true)]
    [InlineData("850709-9805", true)]
    [InlineData("990230-1234", false)]
    [InlineData("191212+9807", true)]
    [InlineData("001231-1234", false)]
    public void ValidatesPersonnummer(string pnr, bool expected)
    {
        Assert.Equal(expected, SwedishPersonalNumberValidator.IsValid(pnr));
    }
}
