const SRC = "https://checkout.razorpay.com/v1/checkout.js";
let loading = null;

// Loads Razorpay's secure payment window when it is first needed
export function loadRazorpay() {
  if (window.Razorpay) return Promise.resolve(window.Razorpay);

  loading ??= new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = SRC;
    script.async = true;
    const fail = () => {
      loading = null;
      script.remove();
      reject(
        new Error(
          "We could not load the secure payment window. Please check your connection, turn off any ad blocker, and try again."
        )
      );
    };
    script.onload = () => (window.Razorpay ? resolve(window.Razorpay) : fail());
    script.onerror = fail;
    document.head.appendChild(script);
  });
  return loading;
}