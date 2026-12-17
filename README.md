# GateCodes

## Automatic invalid-code reports

Invalid-code reports are sent by the Google Apps Script endpoint in
`apps-script/Code.gs`. Deploy it with the Google account that should send and
receive the notifications:

1. Create a project at [script.google.com](https://script.google.com/) and paste
   in `apps-script/Code.gs`.
2. Select **Deploy → New deployment → Web app**. Set **Execute as** to **Me**
   and **Who has access** to **Anyone**, then deploy and authorize the requested
   email permission.
3. The current deployment URL is configured in `index.html`. If you create a
   new deployment, replace `INVALID_REPORT_ENDPOINT` with its URL.
4. Publish the updated page.

After setup, clicking **Report invalid code** sends the entry details directly
to `jstaylor1984@gmail.com`. The endpoint accepts at most 30 reports per hour
across all users. Because the web app is publicly accessible, this limit helps
reduce abuse but is not user-specific.
