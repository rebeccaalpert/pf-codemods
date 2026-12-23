const ruleTester = require("../../ruletester");
import * as rule from "./button-warn-isCircle-with-content";

const message = `This Button has isCircle but is not icon-only. Felt renders icon-only Buttons round automatically, so a Button with content will change shape once isCircle is removed. Review this usage manually.`;

ruleTester.run("button-warn-isCircle-with-content", rule, {
  valid: [
    // icon-only buttons are rendered round automatically
    {
      code: `import { Button } from '@rh-felt/react-core'; <Button isCircle icon={<Icon />} aria-label="Add" />`,
    },
    {
      code: `import { Button } from '@rh-felt/react-core'; <Button isCircle icon={<Icon />} />`,
    },
    // a lone icon child is icon-only too
    {
      code: `import { Button } from '@rh-felt/react-core'; import { PlusIcon } from '@patternfly/react-icons'; <Button isCircle><PlusIcon /></Button>`,
    },
    // JSX comments don't count as content
    {
      code: `import { Button } from '@rh-felt/react-core'; <Button isCircle icon={<Icon />}>{/* add */}</Button>`,
    },
    // no isCircle, no warning (covered by other rules)
    {
      code: `import { Button } from '@rh-felt/react-core'; <Button>Save</Button>`,
    },
    { code: `<Button isCircle>Save</Button>` },
    {
      code: `import { Button } from '@rh-felt/react-styles'; <Button isCircle>Save</Button>`,
    },
  ],
  invalid: [
    // a text button will not be round once isCircle is removed
    {
      code: `import { Button } from '@rh-felt/react-core'; <Button isCircle>OK</Button>`,
      errors: [{ message }],
    },
    // an icon plus text is not icon-only either
    {
      code: `import { Button } from '@rh-felt/react-core'; <Button isCircle icon={<Icon />}>Add</Button>`,
      errors: [{ message }],
    },
    // expression content counts as content
    {
      code: `import { Button } from '@rh-felt/react-core'; <Button isCircle>{'Add'}</Button>`,
      errors: [{ message }],
    },
  ],
});
