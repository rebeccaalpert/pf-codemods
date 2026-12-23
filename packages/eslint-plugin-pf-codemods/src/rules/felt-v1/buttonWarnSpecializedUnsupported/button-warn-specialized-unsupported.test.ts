const ruleTester = require("../../ruletester");
import * as rule from "./button-warn-specialized-unsupported";

const message =
  "This Button feature (favorite, settings, hamburger, stateful, count, docked, or expanded) is not supported on Button. Migrate it manually.";

ruleTester.run("button-warn-specialized-unsupported", rule, {
  valid: [
    { code: `import { Button } from '@rh-felt/react-styles'; <Button isFavorite />` },
    { code: `<Button isSettings />` },
    { code: `import { Button } from '@rh-felt/react-core'; <Button variant="control" isClicked>Browse</Button>` },
  ],
  invalid: [
    {
      code: `import { Button } from '@rh-felt/react-core'; <Button isFavorite aria-label="Favorite" />`,
      errors: [{ message }],
    },
    {
      code: `import { Button } from '@rh-felt/react-core'; <Button isHamburger aria-label="Menu" />`,
      errors: [{ message }],
    },
    {
      code: `import { Button } from '@rh-felt/react-core'; <Button variant="stateful" state="unread" aria-label="Notifications" />`,
      errors: [{ message }],
    },
  ],
});
