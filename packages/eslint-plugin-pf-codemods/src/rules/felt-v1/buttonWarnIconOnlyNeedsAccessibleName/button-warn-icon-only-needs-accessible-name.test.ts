const ruleTester = require("../../ruletester");
import * as rule from "./button-warn-icon-only-needs-accessible-name";

const message = `This Button is icon-only and has no accessible name. Icon-only Buttons are rendered round in Felt; give them an accessible name via aria-label or aria-labelledby.`;

ruleTester.run("button-warn-icon-only-needs-accessible-name", rule, {
  valid: [
    // icon-only buttons with an accessible name
    {
      code: `import { Button } from '@rh-felt/react-core'; <Button icon={<Icon />} aria-label="Add" />`,
    },
    {
      code: `import { Button } from '@rh-felt/react-core'; <Button icon={<Icon />} aria-labelledby="add-button" />`,
    },
    {
      code: `import { Button } from '@rh-felt/react-core'; <Button icon={<Icon />} aria-label={label} />`,
    },
    // buttons with text content are named by their content
    {
      code: `import { Button } from '@rh-felt/react-core'; <Button icon={<Icon />}>Add</Button>`,
    },
    {
      code: `import { Button } from '@rh-felt/react-core'; <Button>Add</Button>`,
    },
    // a lone icon child with a name
    {
      code: `import { Button } from '@rh-felt/react-core'; import { PlusIcon } from '@patternfly/react-icons'; <Button aria-label="Add"><PlusIcon /></Button>`,
    },
    { code: `<Button icon={<Icon />} />` },
    {
      code: `import { Button } from '@rh-felt/react-styles'; <Button icon={<Icon />} />`,
    },
  ],
  invalid: [
    // icon-only without any accessible name
    {
      code: `import { Button } from '@rh-felt/react-core'; <Button icon={<Icon />} />`,
      errors: [{ message }],
    },
    // a lone icon child without a name
    {
      code: `import { Button } from '@rh-felt/react-core'; import { PlusIcon } from '@patternfly/react-icons'; <Button><PlusIcon /></Button>`,
      errors: [{ message }],
    },
    // an empty aria-label does not provide a name
    {
      code: `import { Button } from '@rh-felt/react-core'; <Button icon={<Icon />} aria-label="" />`,
      errors: [{ message }],
    },
    // an empty aria-labelledby does not provide a name
    {
      code: `import { Button } from '@rh-felt/react-core'; <Button icon={<Icon />} aria-labelledby={""} />`,
      errors: [{ message }],
    },
    // aria-label={undefined} does not provide a name
    {
      code: `import { Button } from '@rh-felt/react-core'; <Button icon={<Icon />} aria-label={undefined} />`,
      errors: [{ message }],
    },
  ],
});
