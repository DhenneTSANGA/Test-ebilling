# Ebilling Integration Analysis

This document breaks down the implementation of the ebilling mobile payment integration in this project.

## 1. Client-Side Implementation (`app/checkout/page.tsx`)

The client-side logic is responsible for collecting user information, initiating the payment process, and redirecting the user to the ebilling payment gateway.

### Key Components and Logic:

-   **State Management**: The component uses the `useState` hook to manage the user's email (`email`), phone number (`phone`), and the loading state of the payment button (`isLoading`).
-   **Cart Data**: It uses a Zustand store (`useCartStore`) to access the contents of the shopping cart (`cart`) and calculate the `total` amount and the number of items (`itemCount`).
-   **Payment Form**:
    -   A simple form collects the user's email and Airtel Money phone number.
    -   The "Payer maintenant" (Pay now) button is disabled when `isLoading` is true to prevent multiple submissions. A loader icon is also displayed.

### Payment Process Flow (`handleSubmit` function):

1.  **Prevent Default**: The function starts by preventing the default form submission behavior.
2.  **Set Loading State**: It sets `isLoading` to `true`.
3.  **Construct Invoice Data**: An `invoiceData` object is created containing:
    -   `payer_msisdn`: The phone number entered by the user.
    -   `amount`: The total amount from the cart.
    -   `short_description`: A brief description of the payment.
    -   `payer_email`: The email entered by the user.
    -   `description`: A more detailed description.
    -   `external_reference`: A unique reference for the transaction.
4.  **Create Invoice on Server**: It calls the `createInvoiceOnServer` server action, passing the `invoiceData`. This function (defined in `actions.ts`) communicates with the ebilling API to create a new invoice.
5.  **Get Gateway URL**: Once the invoice is successfully created, the returned `bill_id` is used to call another server action, `getGatewayUrl`. This action requests the payment portal URL from ebilling.
6.  **Redirect to Payment**: The user's browser is then redirected to the URL returned by `getGatewayUrl` using `window.location.href = url;`.
7.  **Error Handling**: A `try...catch` block is used to log any errors that occur during this process. The `finally` block ensures that `isLoading` is set back to `false`, re-enabling the payment button.

## 2. Server-Side Implementation (`actions.ts`)

The `actions.ts` file contains server-side functions that are called from the client-side components. These functions are responsible for communicating with the `ebilling` library to perform payment-related operations.

### `createInvoiceOnServer(data)`

-   **Purpose**: This function is responsible for creating a new invoice in the ebilling system.
-   **Parameters**: It takes an object `data` containing the invoice details (`payer_msisdn`, `amount`, `short_description`, `payer_email`, `description`, `external_reference`).
-   **Logic**: It calls the `ebilling.createInvoice(data)` method from the `ebilling` library and returns the newly created invoice.

### `getGatewayUrl(billId)`

-   **Purpose**: This function retrieves the payment gateway URL for a given invoice.
-   **Parameters**: It takes the `billId` of the invoice as a parameter.
-   **Logic**: It calls the `ebilling.getGatewayPortal(billId, successUrl, notificationUrl)` method. It provides a success URL (`http://localhost:3000/checkout/success`) where the user is redirected after a successful payment, and a notification URL (`http://localhost:3000/api/notification`) where ebilling sends the payment status update. It then returns an object containing the `url`.

## 3. Ebilling Library Initialization (`lib/ebilling.ts`)

This file is responsible for initializing the `ebilling-js` library with the necessary credentials and exporting a singleton instance that can be used throughout the application.

### Initialization:

-   **Library**: It imports the `EbillingJS` class from the `ebilling-js` library.
-   **Instance**: It creates a new instance of `EbillingJS`.
-   **Configuration**: The constructor is called with the following arguments:
    -   `"lab"`: This indicates that the library should be used in sandbox/test mode. For production, this would be changed to `"prod"`.
    -   `process.env.EBILLING_USERNAME!`: The ebilling username, stored in an environment variable.
    -   `process.env.EBILLING_SHARED_KEY!`: The ebilling shared key, stored in an environment variable.
    -   `process.env.EBILLING_DOMAIN!`: The ebilling domain, stored in an environment variable.

### API Key Management:

-   The API keys (`EBILLING_USERNAME`, `EBILLING_SHARED_KEY`, `EBILLING_DOMAIN`) are stored in environment variables. This is a good security practice as it prevents sensitive information from being hardcoded in the source code.
-   The `!` operator is used to assert that the environment variables are non-null. In a production environment, it would be beneficial to add proper error handling in case these variables are not defined.

## 4. Ebilling Callback (`app/api/notification-ebilling/route.ts`)

This file contains the API route that handles the ebilling callback. This is the URL that ebilling sends a POST request to after a payment has been completed.

### Logic:

-   **Function**: The file exports an async `POST` function that takes a `Request` object as a parameter.
-   **Data Parsing**: It parses the incoming form data from the request body using `req.formData()`.
-   **Payload Construction**: It constructs a `payload` object from the form data, extracting the expected fields.
-   **Logging**: It logs the received payload to the console for debugging purposes.
-   **TODO**: It contains a `TODO` comment indicating that this is where the business logic for handling the payment notification should be implemented. This could include:
    -   Saving the transaction details to a database.
    -   Updating the status of the invoice.
    -   Sending a confirmation email to the user.
-   **Response**: It returns a JSON response with `success: true` to acknowledge receipt of the callback. In case of an error, it returns a 500 status code and an error message.

## 5. Summary and Next Steps

This project provides a solid foundation for integrating ebilling mobile payments into a Next.js application. The code is well-structured and easy to follow.

### To implement this in another project, you will need to:

1.  **Install the `ebilling-js` library**: `npm install ebilling-js`
2.  **Create a `lib/ebilling.ts` file**: Copy the existing file and replace the placeholder environment variables with your actual ebilling credentials.
3.  **Create a checkout page**: Create a page similar to `app/checkout/page.tsx` to collect user information and initiate the payment process.
4.  **Create server actions**: Create an `actions.ts` file with `createInvoiceOnServer` and `getGatewayUrl` functions to communicate with the ebilling library.
5.  **Create a callback route**: Create an API route similar to `app/api/notification-ebilling/route.ts` to handle the ebilling callback.
6.  **Implement the business logic in the callback**: Add the necessary code to the callback to handle the payment notification, such as updating your database and sending confirmation emails.
7.  **Set up environment variables**: Make sure to set up the `EBILLING_USERNAME`, `EBILLING_SHARED_KEY`, and `EBILLING_DOMAIN` environment variables in your project.
