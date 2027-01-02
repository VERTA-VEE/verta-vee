import HelpEmail from '../components/HelpEmail.jsx';
import { BackBar } from '../components/ui.jsx';
import { PRIVACY_VERSION } from '../config/settings.js';
import { MONTHS } from '../utils/birthDate.js';

// Mary's Privacy page, with every line checked against what Verta really does.
// When you change the words, change PRIVACY_VERSION in config/settings.js too. The steps are written there.
const [year, month, day] = PRIVACY_VERSION.split('-').map(Number);

export default function Privacy() {
  return (
    <main className="page narrow reading">
      <BackBar title="Privacy" closeTab />
      <h1 className="title">Privacy</h1>

      <h2>Who we are</h2>
      <p>Verta is run by the Verta team, Ile-Ife, Osun State, Nigeria. For any question about your information, write to <HelpEmail /></p>

      <h2>What we collect</h2>
      <ul className="list">
        <li><b>From students:</b> name, date of birth, level, email, password, department and test result. Your password is saved only in a scrambled form that we can’t read. Your test answers are used to work out your result, and are not saved on our server.</li>
        <li><b>From parents or guardians:</b> name, email, relationship to the student, the permission they gave, when they gave it, and which version of this page they saw.</li>
        <li><b>From schools:</b> if a student signs up with a school code, the name of the school.</li>
        <li><b>From your device:</b> your internet address, which we use to stop people misusing Verta. The companies that run our website, and Google, which supplies our lettering, also receive it when you open a page.</li>
      </ul>
      <p>Your browser keeps your login until you close the tab, unfinished test answers for up to 7 days, and your light or dark choice. We don’t use advertising or tracking cookies.</p>

      <h2>Why we use it</h2>
      <p>We use it to create the account, score the test, show results and suggest courses to explore. We rely on consent. For students under 18, that consent comes from a parent or legal guardian.</p>

      <h2>Students under 18</h2>
      <p>A student under 18 can’t create an account or take the test until a parent or guardian agrees. There are two ways:</p>
      <ul className="list">
        <li><b>Online:</b> we keep only the student’s first name and the parent’s email while we wait. If the parent says no, we delete them at once. If nobody answers within 7 days, we delete them too. If the parent agrees, we give them a code for the student. If the code isn’t used within 30 days, we delete those details.</li>
        <li><b>Through a school:</b> the parent signs a form, and the school gives the student a code.</li>
      </ul>

      <h2>How the results work</h2>
      <p>A computer adds up the answers to give each score. The score shows interests, not ability, and it never decides a student’s track. You can ask us to explain a result, or object to it.</p>

      <h2>Olu, our AI helper</h2>
      <p>Verta is adding Olu, an AI helper that answers questions about courses and universities. It may not be open yet when you read this. Using it is a choice.</p>
      <ul className="list">
        <li>The messages in the chat go to Anthropic, an AI company in the United States, and its computer program writes the answers. We don’t send the student’s name, email, date of birth or test result.</li>
        <li>Anthropic does not use the messages to train its AI, and normally deletes them within 30 days. It can keep them for up to 2 years if its safety checks flag them.</li>
        <li>Verta doesn’t save the chat. We only count how many messages a student sends each day, and we delete that count after about a week.</li>
        <li>Students should not type private details in the chat, such as a phone number or address. Olu can make mistakes, and it never makes decisions about a student.</li>
      </ul>

      <h2>Who can see it</h2>
      <p>Only the Verta team members who need it, and the companies that run Verta for us: Render (our server), Neon (our database), Vercel (our website), Google (our emails) and Anthropic (messages to Olu). We do not sell personal information. Schools do not see results.</p>

      <h2>Where it is kept</h2>
      <p>Outside Nigeria. Our server is in Frankfurt, Germany, and our database is in Virginia, in the United States. Information is encrypted while it travels between your phone, our server and our database.</p>

      <h2>How long we keep it</h2>
      <p>We keep it while the account is open. You can delete your account in Settings at any time. That deletes your details, your result and your parent’s or guardian’s permission straight away. Our database company can hold a backup copy for a short time after that. Emails we have sent or received stay in our Gmail account until we delete them.</p>

      <h2>Your rights</h2>
      <p>A student, parent or guardian can ask to see, correct, move or delete the information, object to its use, or withdraw consent at any time. If a parent withdraws consent, we delete the student’s account. Write to <HelpEmail /> and we will reply within 30 days. You can also complain to the Nigeria Data Protection Commission at <a href="https://ndpc.gov.ng" target="_blank" rel="noopener noreferrer">ndpc.gov.ng</a>.</p>

      <h2>If something goes wrong</h2>
      <p>If a data breach puts you at high risk, we will tell you immediately, in plain language, and explain what to do.</p>

      <h2>Changes</h2>
      <p>Last updated: {day} {MONTHS[month - 1]} {year}. If we make an important change, we will tell you and ask for consent again where needed.</p>
    </main>
  );
}
