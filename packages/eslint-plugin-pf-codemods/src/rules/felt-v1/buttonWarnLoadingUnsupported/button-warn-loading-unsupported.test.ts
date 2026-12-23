const ruleTester = require("../../ruletester");
import * as rule from "./button-warn-loading-unsupported";

const message =
  "Button does not support a loading state yet (isLoading and spinnerAria* props). Handle loading externally or wait for Felt loading support.";

ruleTester.run("button-warn-loading-unsupported", rule, {
  valid: [
    { code: `import { Button } from '@rh-felt/react-styles'; <Button isLoading />` },
    { code: `<Button isLoading />` },
    { code: `import { Button } from '@rh-felt/react-core'; <Button>Save</Button>` },
  ],
  invalid: [
    {
      code: `import { Button } from '@rh-felt/react-core'; <Button isLoading>Save</Button>`,
      errors: [{ message }],
    },
    {
      code: `import { Button } from '@rh-felt/react-core'; <Button spinnerAriaValueText="Saving">Save</Button>`,
      errors: [{ message }],
    },
  ],
});
