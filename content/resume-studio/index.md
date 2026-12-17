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
      <button id="saveDraft">Save here</button><button id="loadDraft">Load saved</button><button id="forgetDraft">Delete saved</button>
      <button id="download">Export draft</button><button id="upload">Import draft</button><input type="file" accept=".json" hidden id="importFile">
      <button id="resetDraft">Start over</button>
    </div>
    <p class="note">Your entries stay on this device. Save here keeps one copy in this browser until cleared. On shared devices, skip saving. Export a JSON file for each version. Unsaved changes disappear on reload.</p>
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
