export const NAUKRI_URLS = {
  home: 'https://www.naukri.com/',
  login: 'https://www.naukri.com/nlogin/login',
  dashboard: 'https://www.naukri.com/mnjuser/homepage',
} as const;

export const NAUKRI_SELECTORS = {
  auth: {
    brandLinkName: 'Naukri.com',
    loginLinkName: 'Login',
    loginModalText: 'LoginRegister for free',
    emailInputName: 'Email ID / Username',
    passwordInputName: 'Password',
    submitButtonName: 'Login',
    profileDrawerIcon: '.nI-gNb-drawer__icon, div.nI-gNb-drawer__bars, img.nI-gNb-icon-img',
    logoutButton: 'a[title="Logout"], a:has-text("Logout"), button:has-text("Logout")',
    loginButtonFallback: '#login_Layer',
    emailInputFallback: 'input[placeholder*="Email ID"], #usernameField',
    passwordInputFallback: 'input[type="password"], #passwordField',
    submitButtonFallback: 'button[type="submit"]:has-text("Login")',
  },
  profile: {
    viewProfileLinkName: 'View profile',
    dobInputName: 'Date of birth (DD/MM/YYYY)',
    saveButtonName: 'Save',
    resumeHeadingName: 'Resume',
    deleteResumeIcon: '.border-box.delete',
    uploadResumeButtonName: 'Upload resume',
    resumeFileInput: '#undefined-err-inp',
  },
  popups: {
    voicePromoHeading: 'You’re enrolled!',
    closeButtons: [
      'button[aria-label*="close" i]',
      '[role="dialog"] button:has-text("×")',
      '[role="dialog"] [class*="close" i]',
      '.crossIcon',
      'div[class*="modal" i] [class*="close" i]',
      'div[class*="modal" i] svg[class*="cross" i]',
      'img[alt*="close" i]',
      'button:has-text("Not now")',
      'button:has-text("Skip")',
      'button:has-text("Maybe later")',
    ],
  },
} as const;
