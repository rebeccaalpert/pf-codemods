const ruleTester = require("../../ruletester");
import * as rule from "./button-replace-isBlock-with-display";

ruleTester.run("button-replace-isBlock-with-display", rule, {
  valid: [
    // Not imported from @rh-felt/react-core.
    {
      code: `import { Button } from '@rh-felt/react-styles'; <Button isBlock />`,
    },
    // No import at all.
    {
      code: `<Button isBlock />`,
    },
    // No isBlock prop.
    {
      code: `import { Button } from '@rh-felt/react-core'; <Button>Save</Button>`,
    },
  ],
  invalid: [
    // Bare isBlock, enum not yet imported → replace + add the ButtonDisplay import.
    {
      code: `import { Button } from '@rh-felt/react-core'; <Button isBlock>Save</Button>`,
      output: `import { Button, ButtonDisplay } from '@rh-felt/react-core'; <Button display={ButtonDisplay.block}>Save</Button>`,
      errors: [
        { message: `add missing imports ButtonDisplay from @rh-felt/react-core` },
        {
          message: `isBlock prop for Button has been deprecated. Use display={ButtonDisplay.block} instead.`,
        },
      ],
    },
    // Enum already imported → replace only.
    {
      code: `import { Button, ButtonDisplay } from '@rh-felt/react-core'; <Button isBlock />`,
      output: `import { Button, ButtonDisplay } from '@rh-felt/react-core'; <Button display={ButtonDisplay.block} />`,
      errors: [
        {
          message: `isBlock prop for Button has been deprecated. Use display={ButtonDisplay.block} instead.`,
        },
      ],
    },
    // isBlock={false} → remove the prop, no display, no import.
    {
      code: `import { Button } from '@rh-felt/react-core'; <Button isBlock={false}>Save</Button>`,
      output: `import { Button } from '@rh-felt/react-core'; <Button>Save</Button>`,
      errors: [
        {
          message: `isBlock prop for Button has been deprecated. Use display={ButtonDisplay.block} instead.`,
        },
      ],
    },
    // display already present → drop isBlock (author's display wins).
    {
      code: `import { Button, ButtonDisplay } from '@rh-felt/react-core'; <Button isBlock display={ButtonDisplay.inline}>Save</Button>`,
      output: `import { Button, ButtonDisplay } from '@rh-felt/react-core'; <Button display={ButtonDisplay.inline}>Save</Button>`,
      errors: [
        {
          message: `isBlock prop for Button has been deprecated. Use display={ButtonDisplay.block} instead.`,
        },
      ],
    },
    // Non-static value → report only, no fix.
    {
      code: `import { Button } from '@rh-felt/react-core'; <Button isBlock={props.block} />`,
      output: null,
      errors: [
        {
          message: `isBlock prop for Button has been deprecated. Use display={ButtonDisplay.block} instead.`,
        },
      ],
    },
  ],
});
