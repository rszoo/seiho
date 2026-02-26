export type ActionResult =
  | SuccessActionResult
  | (ErrorActionResult<'invalid'> & {
      errors: Record<string, string[]>;
    })
  | (ErrorActionResult<'conflict'> & {
      message: string;
    })
  | (ErrorActionResult<'unknown'> & {
      message?: string;
    });

type SuccessActionResult = {
  success: true;
};

type ErrorActionResult<Type extends string = string> = {
  success: false;
  type: Type;
};
