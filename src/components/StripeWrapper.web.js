import React from 'react';

// Web mock para evitar que Metro Bundler intente compilar módulos nativos de iOS/Android en la web
export const StripeProvider = ({ children, publishableKey }) => {
  return <>{children}</>;
};

export const useStripe = () => {
  return {
    initPaymentSheet: async () => {
      // En web, regresamos un error amigable indicando que se debe probar en celular
      return { error: { message: "Stripe PaymentSheet (Tarjetas) sólo está disponible en la app nativa (Android/iOS). Por favor, instala la app en tu celular para probar tarjetas, o usa OXXO/SPEI aquí en la web." } };
    },
    presentPaymentSheet: async () => {
      return { error: { message: "Operación no soportada en web." } };
    }
  };
};
