import { FeltButton, FeltButtonStatus } from "@rh-felt/react-core";

export const FeltButtonReplaceIsDangerWithStatusInput = () => (
  <FeltButton variant="secondary" status={FeltButtonStatus.danger}>
    Delete
  </FeltButton>
);
