"use client";

import { useState, useCallback } from "react";
import { CardType, FormErrors, FormValues } from "@/types";
import {
  validateCardholderName,
  validateCardNumber,
  validateExpiry,
  validateCvv,
  validateAmount,
  isFormValid,
  getCardType,
} from "@/utils/validators";
import { formatCardNumber, formatExpiry } from "@/utils/formatters";

const initialValues: FormValues = {
  cardholderName: "",
  cardNumber: "",
  expiry: "",
  cvv: "",
  amount: "",
  currency: "INR",
};

export function useFormValidation() {
  const [values, setValues] = useState<FormValues>(initialValues);
  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<Partial<Record<keyof FormValues, boolean>>>({});
  const [cardType, setCardType] = useState<CardType>("unknown");

  const handleChange = useCallback(
    (field: keyof FormValues, rawValue: string) => {
      let value = rawValue;

      if (field === "cardNumber") {
        const detected = getCardType(rawValue.replace(/\s/g, ""));
        setCardType(detected);
        value = formatCardNumber(rawValue, detected);
      } else if (field === "expiry") {
        value = formatExpiry(rawValue);
      } else if (field === "cvv") {
        value = rawValue.replace(/\D/g, "");
      }

      setValues((prev) => ({ ...prev, [field]: value }));

      if (touched[field]) {
        setErrors((prev) => ({
          ...prev,
          [field]: getFieldError(field, value, cardType),
        }));
      }

      if (field === "cardNumber" && touched.cvv) {
        const detected = getCardType(rawValue.replace(/\s/g, ""));
        setErrors((prev) => ({
          ...prev,
          cvv: validateCvv(values.cvv, detected),
        }));
      }
    },
    [touched, cardType, values.cvv]
  );

  const handleBlur = useCallback(
    (field: keyof FormValues) => {
      setTouched((prev) => ({ ...prev, [field]: true }));
      setErrors((prev) => ({
        ...prev,
        [field]: getFieldError(field, values[field], cardType),
      }));
    },
    [values, cardType]
  );

  const touchAll = useCallback(() => {
    const allTouched = Object.fromEntries(
      Object.keys(initialValues).map((k) => [k, true])
    ) as Partial<Record<keyof FormValues, boolean>>;
    setTouched(allTouched);
    setErrors({
      cardholderName: validateCardholderName(values.cardholderName),
      cardNumber: validateCardNumber(values.cardNumber),
      expiry: validateExpiry(values.expiry),
      cvv: validateCvv(values.cvv, cardType),
      amount: validateAmount(values.amount),
    });
  }, [values, cardType]);

  const reset = useCallback(() => {
    setValues(initialValues);
    setErrors({});
    setTouched({});
    setCardType("unknown");
  }, []);

  const currentErrors: FormErrors = {
    cardholderName: validateCardholderName(values.cardholderName),
    cardNumber: validateCardNumber(values.cardNumber),
    expiry: validateExpiry(values.expiry),
    cvv: validateCvv(values.cvv, cardType),
    amount: validateAmount(values.amount),
  };

  const valid = isFormValid(currentErrors);
  const visibleErrors: FormErrors = Object.fromEntries(
    Object.entries(currentErrors).filter(([k]) => touched[k as keyof FormValues])
  );

  return {
    values,
    errors: visibleErrors,
    touched,
    cardType,
    isValid: valid,
    handleChange,
    handleBlur,
    touchAll,
    reset,
  };
}

function getFieldError(
  field: keyof FormValues,
  value: string,
  cardType: CardType
): string | undefined {
  switch (field) {
    case "cardholderName":
      return validateCardholderName(value);
    case "cardNumber":
      return validateCardNumber(value);
    case "expiry":
      return validateExpiry(value);
    case "cvv":
      return validateCvv(value, cardType);
    case "amount":
      return validateAmount(value);
    default:
      return undefined;
  }
}
