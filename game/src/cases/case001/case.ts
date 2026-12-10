import type { CaseDefinition } from '../../engine/types';

// Public case definition. Contains NO solution data — see solution.ts.
export const case001: CaseDefinition = {
  id: 'case-001',
  caseNumber: 'NT-001',
  title: 'The Missing Prototype',
  company: 'NOVA TECH CORPORATION',
  difficulty: 'Beginner — Level 01',
  skills: ['Source comparison', 'Timeline reconstruction', 'Statement analysis', 'Evidence-based reasoning'],

  documents: [
    { id: 'd01', number: '01', title: 'The Incident', code: 'NT-001', template: 'incident', unlockStage: 0, tagline: 'Case briefing' },
    { id: 'd02', number: '02', title: 'Suspect Files', code: 'SF-003', template: 'suspects', unlockStage: 1, tagline: '3 personnel dossiers' },
    { id: 'd03', number: '03', title: 'Discovery Report', code: 'DR-001', template: 'discovery', unlockStage: 1, tagline: 'Monday, 8:05 AM' },
    { id: 'd04', number: '04', title: 'Access Control Log', code: 'ACL-001', template: 'accessLog', unlockStage: 1, tagline: 'Door card records' },
    { id: 'd05', number: '05', title: 'CCTV & Internal Communications', code: 'CC-005', template: 'cctvMail', unlockStage: 1, tagline: '3 stills · 4 emails' },
    { id: 'd06', number: '06', title: 'Maintenance Report', code: 'MR-014', template: 'maintenance', unlockStage: 1, tagline: 'Facilities alert' },
    { id: 'd07', number: '07', title: 'Investigation Timeline', code: 'IT-007', template: 'timeline', unlockStage: 1, tagline: 'Build the sequence' },
    { id: 'd08', number: '08', title: 'Storage Inspection Report', code: 'SIR-001', template: 'inspection', unlockStage: 3, tagline: 'Released by Security' },
  ],

  suspects: [
    {
      id: 'adam',
      name: 'Adam Hassan',
      position: 'Senior Software Engineer',
      department: 'Product Development — Software',
      access: 'Level 2 · Development Room D-04',
      statement: [
        'I was working on the software testing process on Sunday. I finished my work and left the development area in the late afternoon.',
        'I remember seeing the NOVA-X prototype on the storage table earlier that day, but I did not move it.',
        'I had no reason to take the device outside the room. I was focused on finishing the software tests before the exhibition.',
      ],
      statementTime: 'Monday, 9:15 AM',
      portrait: { skin: '#c99a74', hair: '#2a1d16', hairStyle: 'short', shirt: '#41566e' },
    },
    {
      id: 'sarah',
      name: 'Sarah Kamel',
      position: 'Project Manager',
      department: 'Project Management Office',
      access: 'Level 3 · Development Room D-04, Storage Room S-02',
      statement: [
        'I was reviewing the exhibition preparation checklist on Sunday.',
        "I visited the development area to check on the team's progress. I noticed that the room's cooling system was not working properly, and I informed the relevant team.",
        'I left the area after completing my review. I did not take the prototype with me.',
      ],
      statementTime: 'Monday, 9:40 AM',
      portrait: { skin: '#d8a985', hair: '#3b2418', hairStyle: 'long', shirt: '#6b4a5c' },
    },
    {
      id: 'omar',
      name: 'Omar Nabil',
      position: 'Security Officer',
      department: 'Internal Security Department',
      access: 'Level 3 · Building corridors, Security Corridor',
      statement: [
        'I was responsible for monitoring the building on Sunday evening.',
        'I completed my routine security rounds and checked the main corridors. I did not notice anything unusual.',
        'I did not see anyone carrying the prototype out of the building.',
      ],
      statementTime: 'Monday, 10:05 AM',
      portrait: { skin: '#a97a58', hair: '#1c1c22', hairStyle: 'cap', shirt: '#2c3a4f' },
    },
  ],

  reportCandidates: [
    { id: 'adam', name: 'Adam Hassan', role: 'Senior Software Engineer' },
    { id: 'sarah', name: 'Sarah Kamel', role: 'Project Manager' },
    { id: 'omar', name: 'Omar Nabil', role: 'Security Officer' },
    { id: 'lina', name: 'Lina Mostafa', role: 'Laboratory Technician' },
    { id: 'outsider', name: 'Unknown outsider', role: 'No access record' },
  ],

  evidence: [
    { id: 'ev-incident', docId: 'd01', kind: 'report', title: 'Last confirmed presence', detail: 'NOVA-X (NX-2048) last physically confirmed in D-04 on Sunday at 5:40 PM.', time: 'Sun 5:40 PM' },
    { id: 'ev-adam-stmt', docId: 'd02', kind: 'statement', title: "Adam's statement", detail: 'Saw the prototype earlier on Sunday; left in the late afternoon; says he did not move it.', people: ['Adam Hassan'] },
    { id: 'ev-sarah-stmt', docId: 'd02', kind: 'statement', title: "Sarah's statement", detail: 'Noticed the cooling problem and informed the team; says she left after her review and did not take the prototype with her.', people: ['Sarah Kamel'] },
    { id: 'ev-omar-stmt', docId: 'd02', kind: 'statement', title: "Omar's statement", detail: 'Completed routine rounds; did not see anyone carrying the prototype out of the building.', people: ['Omar Nabil'] },
    { id: 'ev-discovery', docId: 'd03', kind: 'report', title: 'Empty storage case', detail: 'Lina Mostafa finds the NOVA-X case empty at 8:05 AM Monday and reports it at 8:12 AM. No forced entry.', time: 'Mon 8:05 AM', people: ['Lina Mostafa'] },
    { id: 'ev-acl-adam', docId: 'd04', kind: 'record', title: 'Adam · D-04 · 9:02 AM–4:48 PM', detail: 'Adam Hassan card access to Development Room D-04, entry 9:02 AM, exit 4:48 PM.', time: 'Sun 9:02 AM', people: ['Adam Hassan'] },
    { id: 'ev-acl-sarah1', docId: 'd04', kind: 'record', title: 'Sarah · D-04 · 4:55–5:12 PM', detail: 'Sarah Kamel card access to Development Room D-04, entry 4:55 PM, exit 5:12 PM.', time: 'Sun 4:55 PM', people: ['Sarah Kamel'] },
    { id: 'ev-acl-omar', docId: 'd04', kind: 'record', title: 'Omar · Security Corridor · 6:05–6:22 PM', detail: 'Omar Nabil card access to the Security Corridor, entry 6:05 PM, exit 6:22 PM.', time: 'Sun 6:05 PM', people: ['Omar Nabil'] },
    { id: 'ev-acl-sarah2', docId: 'd04', kind: 'record', title: 'Sarah · D-04 · 6:18–6:27 PM', detail: 'Sarah Kamel card access to Development Room D-04, entry 6:18 PM, exit 6:27 PM.', time: 'Sun 6:18 PM', people: ['Sarah Kamel'] },
    { id: 'ev-acl-sarah3', docId: 'd04', kind: 'record', title: 'Sarah · S-02 · 6:29–6:36 PM', detail: 'Sarah Kamel card access to Storage Room S-02, entry 6:29 PM, exit 6:36 PM.', time: 'Sun 6:29 PM', people: ['Sarah Kamel'] },
    { id: 'ev-cam1', docId: 'd05', kind: 'image', title: 'CAM 01 · 5:08 PM', detail: 'Sarah Kamel entering the Development Department carrying a tablet and a folder.', time: 'Sun 5:08 PM', people: ['Sarah Kamel'] },
    { id: 'ev-cam2', docId: 'd05', kind: 'image', title: 'CAM 02 · 6:20 PM', detail: 'Sarah Kamel leaving the room; a small equipment trolley partially visible; object not identifiable.', time: 'Sun 6:20 PM', people: ['Sarah Kamel'] },
    { id: 'ev-cam3', docId: 'd05', kind: 'image', title: 'CAM 03 · 6:33 PM', detail: 'A person carrying a folder near Storage Room S-02; no clear view of the equipment.', time: 'Sun 6:33 PM' },
    { id: 'ev-mail1', docId: 'd05', kind: 'email', title: 'Email 01 · Cooling alert', detail: 'Maintenance → Sarah, 5:52 PM: abnormal temperature in D-04; take precautions for stored equipment.', time: 'Sun 5:52 PM', people: ['Sarah Kamel'] },
    { id: 'ev-mail2', docId: 'd05', kind: 'email', title: 'Email 02 · Temporary storage', detail: 'Sarah → Omar, 6:03 PM: may need to move sensitive equipment; is Storage Room S-02 available?', time: 'Sun 6:03 PM', people: ['Sarah Kamel', 'Omar Nabil'] },
    { id: 'ev-mail3', docId: 'd05', kind: 'email', title: 'Email 03 · S-02 available', detail: 'Omar → Sarah, 6:11 PM: S-02 is available; record moved equipment in the inventory system and inform the department.', time: 'Sun 6:11 PM', people: ['Omar Nabil', 'Sarah Kamel'] },
    { id: 'ev-mail4', docId: 'd05', kind: 'email', title: 'Email 04 · Exhibition update', detail: 'Sarah → PM Team, Mon 7:45 AM: reviewing the checklist; team should confirm required equipment is ready.', time: 'Mon 7:45 AM', people: ['Sarah Kamel'] },
    { id: 'ev-maint', docId: 'd06', kind: 'report', title: 'Maintenance report MR-014', detail: 'Cooling unit failure in D-04 on Sunday evening; relocation of sensitive equipment recommended.', time: 'Sun evening' },
    { id: 'ev-sir', docId: 'd08', kind: 'report', title: 'Prototype located in S-02', detail: 'NOVA-X, serial NX-2048, found in Storage Room S-02. No damage. Inventory not updated after relocation.', time: 'Mon' },
  ],

  timelineEvents: [
    { id: 't1', time: 'Sunday 5:40 PM', text: 'Last confirmed presence of NOVA-X.', sourceDocId: 'd01', sourceLabel: 'Doc 01 · Incident' },
    { id: 't2', time: 'Sunday 5:52 PM', text: 'Cooling system alert.', sourceDocId: 'd05', sourceLabel: 'Doc 05 · Email 01' },
    { id: 't3', time: 'Sunday 6:03 PM', text: 'Sarah asks about temporary storage.', sourceDocId: 'd05', sourceLabel: 'Doc 05 · Email 02' },
    { id: 't4', time: 'Sunday 6:11 PM', text: 'Omar confirms S-02 is available.', sourceDocId: 'd05', sourceLabel: 'Doc 05 · Email 03' },
    { id: 't5', time: 'Sunday 6:18 PM', text: 'Sarah enters Development Room D-04.', sourceDocId: 'd04', sourceLabel: 'Doc 04 · Access Log' },
    { id: 't6', time: 'Sunday 6:29 PM', text: 'Sarah accesses Storage Room S-02.', sourceDocId: 'd04', sourceLabel: 'Doc 04 · Access Log' },
    { id: 't7', time: 'Monday 8:05 AM', text: 'Lina discovers the empty storage case.', sourceDocId: 'd03', sourceLabel: 'Doc 03 · Discovery' },
    { id: 't8', time: 'Monday 8:12 AM', text: 'Missing equipment is reported.', sourceDocId: 'd03', sourceLabel: 'Doc 03 · Discovery' },
  ],

  stages: [
    {
      id: 'briefing',
      title: 'Case Briefing',
      objective: 'Open Document 01 — The Incident — and read the case briefing.',
      hints: [
        'Every investigation starts with knowing exactly what is missing and when it was last seen.',
        'Open "01 · The Incident" in the archive. Note the serial number and the last confirmed time.',
        'The last confirmed presence (Sunday, 5:40 PM) is your anchor: anything relevant must happen after it and before Monday 8:05 AM.',
      ],
    },
    {
      id: 'gather',
      title: 'Gather Evidence',
      objective: 'Examine documents 02 to 06: suspects, discovery, access log, CCTV & emails, maintenance.',
      hints: [
        'Read every source before judging anyone. Statements are claims; records are traces.',
        'Compare the Suspect Files (02) with the Access Control Log (04). Does every statement match the card records?',
        'One statement says its author "left the area after completing my review". Check whether that same access card appears again in the log after 6:00 PM — and which rooms it opened.',
      ],
    },
    {
      id: 'reconstruct',
      title: 'Reconstruct the Timeline',
      objective: 'Arrange the events in Document 07 in chronological order and file (save) the timeline.',
      hints: [
        'A clear sequence turns scattered facts into a story. Put the events in order.',
        'Use the times from the Emails (05), the Access Log (04) and the Discovery Report (03).',
        'Notice the chain: an alert at 5:52, a storage request at 6:03, an approval at 6:11 — and then badge activity minutes later.',
      ],
    },
    {
      id: 'confirm',
      title: 'Confirm the Location',
      objective: 'Review the newly released Document 08 — Storage Inspection Report.',
      hints: [
        'New evidence has been released to you. Open it.',
        'Open "08 · Storage Inspection Report" and check the serial number against Document 01.',
        'The serial NX-2048 found in S-02 matches the missing prototype — and S-02 is the room named in Email 02 and Email 03.',
      ],
    },
    {
      id: 'report',
      title: 'File the Final Report',
      objective: 'Complete the Final Investigation Report and submit your conclusion.',
      hints: [
        'Answer each question only with what the documents can prove.',
        'Select the evidence that shows a reason, a request, an approval, the movements and the final location.',
        'The cooling alert explains WHY; Emails 02–03 explain WHERE it was planned to go; the access log shows WHEN; the inspection confirms the result.',
      ],
    },
  ],

  companionKnowledge: [
    { keywords: ['nova', 'prototype', 'serial', 'nx-2048', 'nx2048', 'missing'], answer: 'NOVA-X is the only working prototype, serial NX-2048. It was last physically confirmed in Development Room D-04 on Sunday at 5:40 PM (Doc 01).' },
    { keywords: ['cool', 'temperature', 'maintenance', 'hvac', 'heat'], answer: 'The Maintenance Report (Doc 06) and Email 01 describe a cooling failure in D-04 on Sunday evening. The report recommends temporary relocation of sensitive equipment — but does not say who moved what.' },
    { keywords: ['s-02', 's02', 'storage room', 'backup'], answer: 'Storage Room S-02 is the backup equipment storage room. Look at who asked about it, who approved it, and whose badge opened it on Sunday evening.' },
    { keywords: ['access', 'badge', 'card', 'log', 'acl'], answer: 'The Access Control Log (Doc 04) records door access by employee cards. Remember its own note: it does not prove what object anyone carried.' },
    { keywords: ['cctv', 'camera', 'cam', 'video', 'footage', 'trolley'], answer: 'There are three CCTV stills in Doc 05. They support movements, but none clearly identifies the object on the trolley — treat them as supporting, not decisive.' },
    { keywords: ['email', 'mail', 'message'], answer: 'Doc 05 has four internal emails. Pay attention to their timestamps and the order of the conversation between Sarah and Omar.' },
    { keywords: ['adam'], answer: "Adam Hassan, Senior Software Engineer. His card left D-04 at 4:48 PM — before the prototype's last confirmed presence at 5:40 PM. Does anything place him there later?" },
    { keywords: ['sarah'], answer: 'Sarah Kamel, Project Manager. Compare her statement with the Access Log and the emails she sent and received on Sunday evening.' },
    { keywords: ['omar'], answer: 'Omar Nabil, Security Officer. His card shows the Security Corridor from 6:05 to 6:22 PM. Check what he wrote in Email 03.' },
    { keywords: ['lina'], answer: 'Lina Mostafa, Laboratory Technician, discovered the empty case at 8:05 AM Monday and reported it at 8:12 AM (Doc 03).' },
    { keywords: ['inventory', 'record'], answer: 'Email 03 asked for any moved equipment to be recorded in the inventory system. Compare that request with what the documents say about the inventory status.' },
    { keywords: ['timeline', 'order', 'sequence'], answer: 'Open Doc 07 and drag the events into order. Each card shows which document it came from — use those to double-check.' },
    { keywords: ['board', 'connect', 'link', 'pin'], answer: 'On the Evidence Board, pin evidence, then use "Connect" and click two cards to tie them with red string. Label the link with your reasoning.' },
  ],

  questions: [
    {
      id: 'what',
      label: 'What happened to NOVA-X?',
      options: [
        { id: 'a', text: 'It was stolen and taken out of the building.' },
        { id: 'b', text: 'It was relocated to backup storage and the move was not recorded.' },
        { id: 'c', text: 'It was damaged during testing and hidden inside D-04.' },
        { id: 'd', text: 'It was taken early to the exhibition venue.' },
      ],
    },
    {
      id: 'when',
      label: 'When was it moved?',
      options: [
        { id: 'a', text: 'Sunday, between 4:55 PM and 5:12 PM' },
        { id: 'b', text: 'Sunday, between 5:40 PM and 5:52 PM' },
        { id: 'c', text: 'Sunday, between 6:18 PM and 6:36 PM' },
        { id: 'd', text: 'Monday, between 7:45 AM and 8:05 AM' },
      ],
    },
    {
      id: 'why',
      label: 'Why was it moved?',
      options: [
        { id: 'a', text: 'To sell it to a competitor before the exhibition.' },
        { id: 'b', text: 'To protect it from the cooling system malfunction in D-04.' },
        { id: 'c', text: 'To finish the software tests in another room.' },
        { id: 'd', text: 'To prepare it for transport to the exhibition.' },
      ],
    },
    {
      id: 'where',
      label: 'Where was it found?',
      options: [
        { id: 'a', text: 'Development Room D-04' },
        { id: 'b', text: 'Storage Room S-02' },
        { id: 'c', text: 'Security Corridor' },
        { id: 'd', text: 'Exhibition hall' },
      ],
    },
  ],
};
