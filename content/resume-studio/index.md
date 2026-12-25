---
title: Resume Studio
hide:
  - navigation
  - toc
---

<link rel="stylesheet" href="../assets/resume-studio.css">
<div id="studio">
  <header>
    <small>CAREER TOOLKIT &nbsp; / &nbsp; FREE · NO SIGN-IN</small>
    <h1>Resume Studio</h1>
    <p>Build a resume for your first internship, your next role or a career change.</p>
  </header>
  <noscript>Enable JavaScript to edit and print your resume in this browser.</noscript>
  <div id="workspace" hidden>
    <div class="actions">
      <button class="primary" id="aiStart">AI rewrite · Project notes</button>
      <button id="saveDraft">Save here</button><button id="loadDraft">Load saved</button><button id="forgetDraft">Delete saved</button>
      <button id="download">Export draft</button><button id="upload">Import draft</button><input type="file" accept=".json" hidden id="importFile">
      <button id="resetDraft">Start over</button>
    </div>
    <p class="note">Your draft stays in this browser. Cloud AI sends only the text you review and approve. Skip saving on shared devices. Export a JSON file for each version. Unsaved changes disappear on reload.</p>
    <p class="note">Switching between learn.sumahaa.com and jvenkat2104-debug.github.io? Saved drafts are separate. Use <strong>Export draft</strong> on the original site, then <strong>Import draft</strong> on the other.</p>
    <dialog id="rewrite" aria-labelledby="rewriteTitle">
      <button id="cancelAI" style="float:right">Cancel</button>
      <h2 id="rewriteTitle">AI rewrite</h2>
      <label><span id="notesLabel">What did you do? Include tools, decisions and any verified results.</span>
        <textarea id="rough" rows="4" maxlength="5000" placeholder="I built the menu screen for our canteen app in React and tested it with classmates."></textarea>
      </label>
      <label id="jobLabel" hidden>Job description to send<textarea id="jobNotes" rows="4" maxlength="8000"></textarea></label>
      <p class="note">Remove names, contact details and confidential information. <a href="https://developers.openai.com/api/docs/guides/your-data" target="_blank" rel="noopener noreferrer">OpenAI data controls</a></p>
      <label><input type="checkbox" id="consent"> I’m 18 or older and agree to send the text above through Cloudflare to OpenAI for this request.</label>
      <button class="primary" id="cloudAI" disabled>Rewrite with AI</button>
      <details id="alternatives"><summary>Other ways to rewrite</summary>
      <p id="aiHint"></p>
      <div class="actions">
        <button id="generate" class="primary" hidden>Rewrite on this device</button>
        <button id="copyPrompt">Copy AI prompt</button>
        <a href="https://chatgpt.com/" target="_blank" rel="noopener noreferrer">Open ChatGPT ↗</a>
      </div>
      <textarea id="manualPrompt" aria-label="Prompt to copy" rows="4" readonly hidden></textarea>
      </details>
      <p role="status" id="aiStatus"></p>
      <label id="answerLabel">Review or paste the suggestion. Check every claim and remove invented details.
        <textarea id="suggestion" rows="4"></textarea>
      </label>
      <button class="primary" id="applyAI" disabled>Use suggestion</button>
    </dialog>
    <div role="status" id="message"></div>
    <div class="columns">
      <section>
        <label>Career stage<select id="stage"></select></label>
        <p id="advice"></p>
        <div id="editor"></div>
        <button id="custom">+ Custom section</button>
        <details><summary>Job description check</summary>
          <label>Paste the job description<textarea id="job" rows="5"></textarea></label>
          <p id="matches"></p>
          <button id="aiMatch">Compare with AI</button>
        </details>
        <h2>Resume review</h2>
        <button id="aiReview">Review with AI</button>
        <ul id="review"></ul>
      </section>
      <section class="proof">
        <div class="actions">
          <label>Template<select id="template"><option>Modern</option><option>Classic</option></select></label>
          <button class="primary" id="printResume">Print / Save PDF</button>
        </div>
        <p class="note">Live preview · Choose Save as PDF in the print dialog. Turn off browser headers and footers and check page breaks.</p>
        <div id="paper" aria-label="Resume preview"></div>
      </section>
    </div>
  </div>
</div>
<script src="../assets/resume-studio.js" defer></script>
