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
    <p class="note">Use AI rewrite inside Projects, Experience, Achievements or your summary. Studio keeps entries on this device. Only share anonymised notes with external AI tools. Save here keeps one browser copy. Skip saving on shared devices. Export a JSON file for each version. Unsaved changes disappear on reload.</p>
    <dialog id="rewrite" aria-labelledby="rewriteTitle">
      <button id="cancelAI" style="float:right">Cancel</button>
      <h2 id="rewriteTitle">AI rewrite</h2>
      <label>What did you do? Include tools, decisions and any verified results.
        <textarea id="rough" rows="4" maxlength="5000" placeholder="I built the menu screen for our canteen app in React and tested it with classmates."></textarea>
      </label>
      <p id="aiHint"></p>
      <div class="actions">
        <button id="generate" class="primary" hidden>Rewrite on this device</button>
        <button id="copyPrompt">Copy AI prompt</button>
        <a href="https://chatgpt.com/" target="_blank" rel="noopener noreferrer">Open ChatGPT ↗</a>
      </div>
      <p role="status" id="aiStatus"></p>
      <textarea id="manualPrompt" aria-label="Prompt to copy" rows="4" readonly hidden></textarea>
      <label>Review or paste the suggestion. Check every claim and remove invented details.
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
        </details>
        <h2>Resume review</h2>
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
