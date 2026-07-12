export function isProductionEnv(): boolean {
  return process.env.APP_ENV === 'production' || process.env.APP_ENV === 'prod';
}

export function isStagingEnv(): boolean {
  return process.env.APP_ENV === 'staging';
}
