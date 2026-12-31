// The official website of each university, checked by hand on 31 December 2026.
// The name must match the backend exactly. A university that is not in this list is shown
// without a link, so when you add one, confirm its real address first and never guess.
//
// Olabisi Onabanjo University (OOU) is left out on purpose. Its real address is https://www.oouagoiwoye.edu.ng/
// but on that day the page had gambling links in its footer, a sign it was hacked. Add it once it is clean.
const SITES = {
  'University of Lagos (UNILAG)': 'https://unilag.edu.ng/',
  'University of Ibadan (UI)': 'https://ui.edu.ng/',
  'Obafemi Awolowo University (OAU)': 'https://oauife.edu.ng/',
  'University of Nigeria Nsukka (UNN)': 'https://www.unn.edu.ng/',
  'Ahmadu Bello University (ABU)': 'https://abu.edu.ng/',
  'Lagos State University (LASU)': 'https://lasu.edu.ng/',
  'Ambrose Alli University (AAU)': 'https://aauekpoma.edu.ng/',
  'Prince Abubakar Audu University (PAAU)': 'https://paau.edu.ng/',
  'Osun State University (UNIOSUN)': 'https://uniosun.edu.ng/',
  'Covenant University (CU)': 'https://covenantuniversity.edu.ng/',
  'Babcock University (BU)': 'https://babcock.edu.ng/',
  'Landmark University (LU)': 'https://www.lmu.edu.ng/',
  'Pan-Atlantic University (PAU)': 'https://www.pau.edu.ng/',
  'Bowen University (BUI)': 'https://bowen.edu.ng/',
};

export const universitySite = (name) => SITES[name];
