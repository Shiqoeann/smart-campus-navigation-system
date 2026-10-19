import { db } from './db';
import { calculateNextClass, getTodayClasses, getWeekTimetable, getNextFreePeriod, getCurrentDayName } from './timetable';
import { calculateDijkstraRoute, findClosestNode } from './navigation';
import { ChatMessage, NextClassResponse, TimetableEntry } from '../src/types';

interface ChatContext {
  studentId: number;
  currentLocationName?: string;
  currentLatitude?: number;
  currentLongitude?: number;
  currentQrCode?: string;
}

export async function processAIChat(
  query: string,
  context: ChatContext
): Promise<ChatMessage> {
  const { studentId, currentLocationName, currentLatitude, currentLongitude, currentQrCode } = context;

  const student = db.findUserById(studentId);
  const nextClassInfo: NextClassResponse = calculateNextClass(studentId);
  const todayClasses: TimetableEntry[] = getTodayClasses(studentId);
  const currentDay = getCurrentDayName();
  const freePeriod = getNextFreePeriod(studentId);

  // Normalize query
  const q = query.trim().toLowerCase();

  // 1. DETERMINISTIC QUICK INTENT HANDLING (Accurate Database Grounding)
  // Intent: Next Class / "Where is my next class" / "Take me to my next class"
  if (
    q.includes('next class') ||
    q.includes('next lecture') ||
    q.includes('where is my class') ||
    q.includes('where do i go') ||
    (q.includes('navigate') && q.includes('class'))
  ) {
    if (!nextClassInfo.hasClass || !nextClassInfo.entry) {
      return {
        id: 'msg-' + Date.now(),
        sender: 'assistant',
        content: `You have no more scheduled classes for today (${currentDay}). Enjoy your free time or visit the Dr. William S. Ruto Academic Library!`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        actions: [
          { type: 'view_timetable', label: 'View Full Timetable', payload: {} },
          { type: 'view_map', label: 'Explore Campus Map', payload: {} },
        ],
        quickReplies: ["Today's classes", 'Find library', 'Campus facilities'],
        aiProvider: 'campus_brain',
      };
    }

    const entry = nextClassInfo.entry;
    const isNow = nextClassInfo.status === 'NOW';
    const statusPrefix = isNow
      ? `Your class is currently in progress:`
      : `Your next scheduled class is:`;

    const contentText = `${statusPrefix}\n\n**${entry.courseCode} — ${entry.courseName}**\n- **Time:** ${entry.startTime} – ${entry.endTime} (${entry.dayOfWeek})\n- **Location:** ${entry.buildingName}, **${entry.roomName}**\n- **Lecturer:** ${entry.lecturerName || 'Assigned Faculty'}\n\n${
      currentLocationName ? `Starting from your current position at **${currentLocationName}**.` : 'Click below to plot your direct walking route.'
    }`;

    // Target node ID for navigation
    const targetNodeId = entry.roomId ? db.getRoomById(entry.roomId)?.nodeId || 21 : 21;

    return {
      id: 'msg-' + Date.now(),
      sender: 'assistant',
      content: contentText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      actions: [
        {
          type: 'navigate',
          label: `Navigate to ${entry.roomCode || entry.roomName}`,
          payload: {
            destinationNodeId: targetNodeId,
            destinationName: `${entry.buildingName} - ${entry.roomName}`,
            buildingId: entry.buildingId,
            roomId: entry.roomId,
          },
        },
        { type: 'view_timetable', label: 'View Week Schedule', payload: {} },
      ],
      quickReplies: ['What classes do I have today?', 'Where is the library?', 'Find a restroom'],
      aiProvider: 'campus_brain',
    };
  }

  // Intent: Today's Schedule
  if (q.includes("today's class") || q.includes('today schedule') || q.includes('classes today') || q === 'today') {
    if (!todayClasses.length) {
      return {
        id: 'msg-' + Date.now(),
        sender: 'assistant',
        content: `You have no lectures scheduled for **${currentDay}**. You have a free study day!`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        actions: [{ type: 'view_timetable', label: 'View Week Timetable', payload: {} }],
        quickReplies: ['Next class', 'Find library', 'Campus map'],
        aiProvider: 'campus_brain',
      };
    }

    const classList = todayClasses
      .map(
        (c, i) =>
          `${i + 1}. **${c.startTime} - ${c.endTime}**: ${c.courseCode} (${c.courseName})\n   📍 ${c.buildingName} — *${c.roomName}*`
      )
      .join('\n\n');

    return {
      id: 'msg-' + Date.now(),
      sender: 'assistant',
      content: `Here is your schedule for **${currentDay}** (${todayClasses.length} sessions):\n\n${classList}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      actions: [
        { type: 'view_timetable', label: 'Open Schedule View', payload: {} },
        {
          type: 'navigate',
          label: 'Take me to next class',
          payload: {
            destinationNodeId: nextClassInfo.entry?.roomId ? db.getRoomById(nextClassInfo.entry.roomId)?.nodeId || 21 : 21,
            destinationName: nextClassInfo.entry?.roomName || 'Classroom',
          },
        },
      ],
      quickReplies: ['Where is my next class?', 'Where is the cafeteria?', 'Find Block C'],
      aiProvider: 'campus_brain',
    };
  }

  // Intent: Find Room 204 or Block C or specific buildings
  const buildings = db.getBuildings();
  const rooms = db.getRooms();

  for (const r of rooms) {
    if (q.includes(r.code.toLowerCase()) || q.includes(r.name.toLowerCase()) || (q.includes('204') && r.code.includes('204'))) {
      const b = buildings.find(bld => bld.id === r.buildingId);
      return {
        id: 'msg-' + Date.now(),
        sender: 'assistant',
        content: `**${r.name} (${r.code})** is located in **${b?.name || 'Academic Block'}** on **Floor ${r.floor}** (${r.wing || 'Main Wing'}).\n- **Capacity:** ${r.capacity} seats\n- **Type:** ${r.type.replace('_', ' ').toUpperCase()}\n- **Equipment:** ${r.hasProjector ? 'Projector ✅ ' : ''}${r.hasComputers ? 'Computer Lab ✅' : ''}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        actions: [
          {
            type: 'navigate',
            label: `Navigate to ${r.code}`,
            payload: {
              destinationNodeId: r.nodeId || 21,
              destinationName: `${b?.name || ''} - ${r.name}`,
              buildingId: r.buildingId,
              roomId: r.id,
            },
          },
          {
            type: 'view_building',
            label: `View ${b?.name}`,
            payload: { buildingId: b?.id },
          },
        ],
        quickReplies: ['Take me to my next class', 'Show on map', 'Where is the library?'],
        aiProvider: 'campus_brain',
      };
    }
  }

  for (const b of buildings) {
    if (q.includes(b.name.toLowerCase()) || q.includes(b.code.toLowerCase()) || (b.code === 'LIB' && q.includes('library')) || (b.code === 'HEALTH' && q.includes('clinic'))) {
      const bRooms = rooms.filter(rm => rm.buildingId === b.id);
      const roomStr = bRooms.length ? `\n\n**Notable Rooms & Labs:**\n` + bRooms.map(rm => `- ${rm.name} (Floor ${rm.floor})`).join('\n') : '';

      return {
        id: 'msg-' + Date.now(),
        sender: 'assistant',
        content: `**${b.name} (${b.code})**\n${b.description}\n\n- **Category:** ${b.category.toUpperCase()}\n- **Floors:** ${b.floors}\n- **Opening Hours:** ${b.openingHours || 'Standard Campus Hours'}${roomStr}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        actions: [
          {
            type: 'navigate',
            label: `Navigate to ${b.name}`,
            payload: {
              destinationNodeId: db.getNodes().find(n => n.buildingId === b.id)?.id || 5,
              destinationName: b.name,
              buildingId: b.id,
            },
          },
          {
            type: 'view_building',
            label: 'Building Directory',
            payload: { buildingId: b.id },
          },
        ],
        quickReplies: ['Show on map', 'Where is my next class?', "Today's timetable"],
        aiProvider: 'campus_brain',
      };
    }
  }

  const groqKey = process.env.GROQ_API_KEY;
  if (groqKey && groqKey.trim().length > 0) {
    try {
      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${groqKey}`,
        },
        body: JSON.stringify({
          model: process.env.GROQ_MODEL || 'llama-3.3-70b-versatile',
          messages: [
            {
              role: 'system',
              content: `You are the Mount Kenya University campus assistant. Help ${student?.name || 'the student'} with campus guidance. Today is ${currentDay}; their next class is ${nextClassInfo.entry?.courseName || 'none scheduled'}, and their current location is ${currentLocationName || 'campus'}. ${freePeriod.message}`,
            },
            { role: 'user', content: query },
          ],
          temperature: 0.4,
        }),
      });

      if (!response.ok) {
        throw new Error(`Groq API returned HTTP ${response.status}.`);
      }

      const data = await response.json();
      const aiText = data.choices?.[0]?.message?.content;
      if (typeof aiText === 'string' && aiText.trim()) {
        return {
          id: 'msg-' + Date.now(),
          sender: 'assistant',
          content: aiText,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          actions: [
            { type: 'view_map', label: 'Open Campus Map', payload: {} },
            { type: 'view_timetable', label: 'My Timetable', payload: {} },
          ],
          quickReplies: ['Where is my next class?', 'Navigate to Block C', 'Library hours'],
          aiProvider: 'groq',
        };
      }
    } catch (groqErr) {
      console.warn('Groq request failed or unreachable, trying the configured campus AI fallback.', groqErr);
    }
  }

  // Kognitiv Core remains available as a secondary hosted AI provider.
  const kognitivKey = process.env.KOGNITIV_API_KEY;
  const kognitivUrl = process.env.KOGNITIV_API_URL || 'https://api.kognitivcore.app/v1/chat/completions';
  const kognitivModel = process.env.KOGNITIV_MODEL || 'kognitiv-core-v2.7';

  // Structured System Context for Mount Kenya University
  const systemPrompt = `You are the AI Campus Assistant for Mount Kenya University (MKU) Main Campus in Thika, Kenya.
You are helping student: ${student?.name || 'Aristote'} (${student?.program || 'BSc IT'}).

CURRENT REAL-TIME CONTEXT:
- Local Day: ${currentDay}
- Current Student Location: ${currentLocationName || 'Campus Main Grounds'}
- Next Class: ${nextClassInfo.hasClass ? `${nextClassInfo.entry?.courseCode} (${nextClassInfo.entry?.courseName}) at ${nextClassInfo.entry?.startTime} in ${nextClassInfo.entry?.buildingName}, ${nextClassInfo.entry?.roomName}` : 'No further classes today.'}
- Free Status: ${freePeriod.message}

CAMPUS DIRECTORY SUMMARY:
- Block A: Computing & Informatics (Cisco Lab 1, Room 201, Room 305)
- Block B: Business & Economics (Room 102, Room 205)
- Block C: Engineering & Science (Room 204 Advanced Lab, Room 101, Room 302)
- Library: Dr. William S. Ruto Academic Library (E-Resource Hub 120 PCs, Open 07:00 - 22:00)
- Admin Block: Vice Chancellor, Academic Registrar, Student Finance Cashier
- ICT Center: AI Robotics Lab, Eduroam Wi-Fi, IT Helpdesk
- Health Centre: 24/7 Outpatient, Pharmacy, First Aid
- Student Centre: Mess & Cafeteria (Chapati, Ndengu, Beef stew), ATMs, Prayer Hall
- Sports: Athletics track, Football pitch, Basketball
- Main Gate: Gate A on General Kago Road; Pedestrian Gate B towards Thika Town

Answer with concise, helpful, friendly, and accurate campus guidance. Mention exact building names, room codes, floor levels, and walking directions when relevant.`;

  if (kognitivKey && kognitivKey.trim().length > 0) {
    try {
      const response = await fetch(kognitivUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${kognitivKey}`,
        },
        body: JSON.stringify({
          model: kognitivModel,
          query: `${systemPrompt}\n\nUser Question: ${query}`,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        const aiText = data.choices?.[0]?.message?.content || data.reply || data.response || data.output || data.text || '';
        if (aiText) {
          return {
            id: 'msg-' + Date.now(),
            sender: 'assistant',
            content: aiText,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            actions: [
              { type: 'view_map', label: 'Open Campus Map', payload: {} },
              { type: 'view_timetable', label: 'My Timetable', payload: {} },
            ],
            quickReplies: ['Where is my next class?', 'Navigate to Block C', 'Library hours'],
            aiProvider: 'kognitiv',
          };
        }
      }
    } catch (kognitivErr) {
      console.warn('Kognitiv Core request failed or unreachable, trying fallback...', kognitivErr);
    }
  }

  // SMART CAMPUS HEURISTIC REASONING ENGINE (Guaranteed 100% Offline Uptime)
  let fallbackContent = `Hello ${student?.name || 'Student'}! I am your Mount Kenya University Smart Campus Assistant.\n\n`;

  if (q.includes('library') || q.includes('book') || q.includes('study')) {
    fallbackContent += `The **Dr. William S. Ruto Academic Library** is open today from **07:00 AM to 10:00 PM**.\n- Ground floor: Book Lending & Printing services\n- 2nd floor: E-Resource Multimedia Lab (120 PCs)\n- 3rd/4th floors: Silent Research Carrels.`;
  } else if (q.includes('food') || q.includes('eat') || q.includes('lunch') || q.includes('cafeteria') || q.includes('mess')) {
    fallbackContent += `The **Student Cafeteria (Mess)** is located at the Student Centre (Ground Floor). Serving hot student meals from **06:30 AM to 09:30 PM**. KCB and Equity ATMs are right next to the entrance.`;
  } else if (q.includes('wifi') || q.includes('internet') || q.includes('eduroam') || q.includes('portal')) {
    fallbackContent += `Campus Wi-Fi (**MKU-Eduroam** and **MKU-Students**) is active with 1 Gbps fiber. If you need IT assistance, visit the **ICT Innovation Center** next to Block B.`;
  } else if (q.includes('health') || q.includes('sick') || q.includes('doctor') || q.includes('emergency') || q.includes('clinic')) {
    fallbackContent += `The **MKU Health Centre & Sanatorium** is open **24 Hours**. Services include emergency triage, clinical consultations, and pharmacy. Located in the South-East zone past Administration.`;
  } else {
    fallbackContent += `I can help you navigate Mount Kenya University, find lecture halls (like Block C Room 204), track your class timetable, locate facilities, or guide your walking route.\n\nTry asking:\n- *"Where is my next class?"*\n- *"Navigate to Block C Room 204"*\n- *"What classes do I have today?"*\n- *"Find the Academic Library"*`;
  }

  return {
    id: 'msg-' + Date.now(),
    sender: 'assistant',
    content: fallbackContent,
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    actions: [
      { type: 'view_map', label: 'Open Campus Map', payload: {} },
      { type: 'view_timetable', label: 'View Timetable', payload: {} },
    ],
    quickReplies: ['Where is my next class?', "Today's schedule", 'Find Block C Room 204', 'Library hours'],
    aiProvider: 'campus_brain',
  };
}
