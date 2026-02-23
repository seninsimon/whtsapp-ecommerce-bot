# Adding Products to WhatsApp Catalog via API

The error `Unsupported post request. Object with ID '...' does not exist...` happens because the default **WhatsApp Temporary Access Token** does not have permission to manage catalogs. It only has permissions to send and receive messages.

To fix this, you need a **System User Access Token** with the `catalog_management` permission.

## Step-by-Step Guide to getting the correct Token

### 1. Go to Business Settings

1. Go to [Facebook Business Settings](https://business.facebook.com/settings/).
2. Select your Business Account.

### 2. Create a System User

1. In the left sidebar, under **Users**, click on **System Users**.
2. Click **Add**.
3. Give the system user a name (e.g., "Catalog API User") and select **Admin** as the System User Role.
4. Click **Create System User** and accept any terms if prompted.

### 3. Assign the Catalog to the System User

1. With your new System User selected, click on **Add Assets**.
2. Go to **Catalogs** (under Data Sources in the left menu of the popup).
3. Select the catalog you are using for your WhatsApp Business Account (Catalog ID: `1154420403295082`).
4. Grant **Full Control (Manage Catalog)** by toggling the switch on.
5. Click **Save Changes**.

### 4. Assign the WhatsApp Account to the System User (Optional but recommended)

1. Still in the "Add Assets" window, go to **WhatsApp Accounts**.
2. Select your WhatsApp account.
3. Grant **Full Control**.
4. Click **Save Changes**.

### 5. Generate the Access Token

1. Select your System User and click **Generate New Token**.
2. Select your App from the dropdown.
3. Under **Permissions**, you must check the following:
   - `catalog_management` (Crucial for syncing products)
   - `whatsapp_business_messaging` (Crucial for the bot)
   - `whatsapp_business_management`
4. Choose Token Expiration: **Never**.
5. Click **Generate Token**.

### 6. Update your `.env` File

1. Copy the generated permanent token (it usually starts with `EA...`).
2. Open your `.env` file in the project.
3. Update the `WHATSAPP_TOKEN` with this new System User token:
   ```env
   WHATSAPP_TOKEN=EAA...your_new_token...
   ```
4. Stop and restart your development server (`pnpm run dev`).

## Troubleshooting

- Verify `WHATSAPP_CATALOG_ID` in your `.env` is indeed the Catalog ID, and not a Business Manager ID. You can find your Catalog ID in [Commerce Manager](https://business.facebook.com/commerce/) by clicking Settings > Catalog.
- Ensure the System User has Admin permissions and that the generated token is kept secret.
