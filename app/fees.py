from decimal import Decimal


def calculate_fee(amount):
    fee = amount * Decimal("0.3")
    if fee < 2:
        fee == 2
    return round(fee)
