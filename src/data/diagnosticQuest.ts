import type { Quest } from '../types'

export const DIAGNOSTIC_QUEST: Quest = {
  id: 'q_diagnostic_01',
  title: 'AI Readiness Assessment',
  description: 'A quick diagnostic across all 4 AI topics — Gen AI, Agent Building, MCP, and Claude Code. Your score determines your starting level and unlocks personalised learning resources.',
  loreText: 'Before you enter Neural City, the AI Sentinels must assess your knowledge of the Grid. Answer truthfully — your learning path depends on it.',
  topicId: 'gen_ai',
  difficulty: 'bronze',
  estimatedMinutes: 6,
  xpReward: 50,
  bonusXP: 0,
  passingScore: 0,       // Always "pass" — it's an assessment, not a test
  timeLimitSeconds: 600,
  isDiagnostic: true,
  personaRelevance: {
    software_engineer: 'required',
    sre: 'required',
    ops: 'required',
    product_manager: 'required',
  },
  prerequisites: [],
  tags: ['diagnostic', 'assessment', 'all-topics', 'start-here'],
  isActive: true,
  createdAt: Date.now(),
  authorId: 'system',
  questions: [
    // ── GEN AI ──────────────────────────────────────────────────────────────
    {
      id: 'dq_01',
      type: 'mcq',
      prompt: 'Which prompting technique involves providing examples of the desired input-output format directly in the prompt?',
      explanation: 'Few-shot prompting provides example input/output pairs in the prompt to guide the model\'s responses. Zero-shot uses no examples, chain-of-thought adds reasoning steps, and role prompting assigns a persona.',
      points: 25,
      multiSelect: false,
      options: [
        { id: 'a', text: 'Zero-shot prompting', isCorrect: false },
        { id: 'b', text: 'Few-shot prompting', isCorrect: true },
        { id: 'c', text: 'Chain-of-thought prompting', isCorrect: false },
        { id: 'd', text: 'Role prompting', isCorrect: false },
      ],
    },
    {
      id: 'dq_02',
      type: 'mcq',
      prompt: 'What does the "temperature" parameter control in an LLM API call?',
      explanation: 'Temperature controls the randomness of the model\'s outputs. A temperature of 0 gives deterministic, focused responses. Higher values (e.g., 1.0) increase creativity and variation.',
      points: 25,
      multiSelect: false,
      options: [
        { id: 'a', text: 'The model\'s processing speed', isCorrect: false },
        { id: 'b', text: 'The randomness and creativity of outputs', isCorrect: true },
        { id: 'c', text: 'The maximum length of the response', isCorrect: false },
        { id: 'd', text: 'The number of training examples used', isCorrect: false },
      ],
    },

    // ── AGENT BUILDING ───────────────────────────────────────────────────────
    {
      id: 'dq_03',
      type: 'mcq',
      prompt: 'What is the defining characteristic that makes an AI agent different from a simple LLM API call?',
      explanation: 'AI agents can autonomously take actions (call tools, browse the web, run code), make sequential decisions, and loop until a task is complete — unlike a single LLM call that just generates one response.',
      points: 25,
      multiSelect: false,
      options: [
        { id: 'a', text: 'Agents run faster than a standard LLM', isCorrect: false },
        { id: 'b', text: 'Agents can only process structured data', isCorrect: false },
        { id: 'c', text: 'Agents take actions, use tools, and make decisions autonomously in a loop', isCorrect: true },
        { id: 'd', text: 'Agents require no prompt engineering', isCorrect: false },
      ],
    },
    {
      id: 'dq_04',
      type: 'mcq',
      prompt: 'In the ReAct prompting framework for AI agents, what do "Reason" and "Act" refer to?',
      explanation: 'ReAct (Reason + Act) interleaves reasoning traces and actions. The model first reasons about the current state (Thought), then takes an action (tool call), then observes the result — iterating until done.',
      points: 25,
      multiSelect: false,
      options: [
        { id: 'a', text: 'A JavaScript framework used to build agent UIs', isCorrect: false },
        { id: 'b', text: 'Interleaving reasoning traces (Thought) with tool Actions', isCorrect: true },
        { id: 'c', text: 'Real-time Execution and Context management', isCorrect: false },
        { id: 'd', text: 'Retrieval-Augmented Context Threading', isCorrect: false },
      ],
    },

    // ── MCP ──────────────────────────────────────────────────────────────────
    {
      id: 'dq_05',
      type: 'mcq',
      prompt: 'What is the primary purpose of the Model Context Protocol (MCP)?',
      explanation: 'MCP is an open standard that provides a unified way for LLMs to connect with external tools, APIs, databases, and data sources — eliminating the need for custom one-off integrations.',
      points: 25,
      multiSelect: false,
      options: [
        { id: 'a', text: 'Speeding up LLM inference on GPUs', isCorrect: false },
        { id: 'b', text: 'A standardised protocol for LLMs to connect with external tools and data sources', isCorrect: true },
        { id: 'c', text: 'Running language models on mobile devices without internet', isCorrect: false },
        { id: 'd', text: 'Encrypting conversations between users and AI systems', isCorrect: false },
      ],
    },
    {
      id: 'dq_06',
      type: 'mcq',
      prompt: 'In the MCP architecture, which component exposes tools and resources to the LLM host application?',
      explanation: 'An MCP Server exposes tools (callable functions), resources (data/files), and prompts to any MCP-compatible host (like Claude Desktop or an IDE). The MCP Client is the host-side connector.',
      points: 25,
      multiSelect: false,
      options: [
        { id: 'a', text: 'MCP Client', isCorrect: false },
        { id: 'b', text: 'MCP Router', isCorrect: false },
        { id: 'c', text: 'MCP Server', isCorrect: true },
        { id: 'd', text: 'MCP Gateway', isCorrect: false },
      ],
    },

    // ── CLAUDE CODE ──────────────────────────────────────────────────────────
    {
      id: 'dq_07',
      type: 'mcq',
      prompt: 'What best describes Claude Code\'s primary use case?',
      explanation: 'Claude Code is an agentic AI tool that operates in your terminal to help with software development — writing code, running tests, making commits, refactoring, and navigating large codebases autonomously.',
      points: 25,
      multiSelect: false,
      options: [
        { id: 'a', text: 'Generating marketing copy and blog posts', isCorrect: false },
        { id: 'b', text: 'An agentic AI coding tool that operates in your terminal and takes real actions on code', isCorrect: true },
        { id: 'c', text: 'A static code analysis tool that only suggests changes', isCorrect: false },
        { id: 'd', text: 'A cloud-based code review service requiring human approval for every action', isCorrect: false },
      ],
    },
    {
      id: 'dq_08',
      type: 'mcq',
      prompt: 'Which file can you create in your project root to give Claude Code persistent, project-specific instructions?',
      explanation: 'CLAUDE.md is the special file Claude Code reads on startup to understand your project — including coding standards, architecture decisions, commands to run, and what to avoid. It\'s like an onboarding doc for your AI teammate.',
      points: 25,
      multiSelect: false,
      options: [
        { id: 'a', text: '.claudeignore', isCorrect: false },
        { id: 'b', text: 'claude.env', isCorrect: false },
        { id: 'c', text: 'CLAUDE.md', isCorrect: true },
        { id: 'd', text: '.claude-settings.json', isCorrect: false },
      ],
    },
  ],
}
