// UniLang Full-Stack Server
const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const { createClient } = require('@supabase/supabase-js');

const app = express();
const PORT = process.env.PORT || 3000;

// Enable CORS and JSON Parsing
app.use(cors());
app.use(express.json());

// Serve Static Frontend Files from "Unilang-main" subdirectory
app.use(express.static(path.join(__dirname, 'Unilang-main')));

// Initialize Supabase Client if keys are configured
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;
let supabase = null;

if (supabaseUrl && supabaseAnonKey && supabaseUrl.trim() !== "" && supabaseAnonKey.trim() !== "") {
    try {
        supabase = createClient(supabaseUrl, supabaseAnonKey);
        console.log('[DB] Connected successfully to Supabase cloud instance.');
    } catch (err) {
        console.error('[DB] Failed to initialize Supabase client:', err.message);
    }
} else {
    console.log('[DB] Running in intelligent local in-memory fallback mode. Configure SUPABASE_URL and SUPABASE_ANON_KEY in your .env file to enable persistent database storage.');
}

// ----------------------------------------------------
// Local In-Memory Fallback Cache / Database Data
// ----------------------------------------------------
let memoryProfile = {
    id: 'default-user',
    username: 'Alex Chen',
    study_days: 128,
    target_language: 'en',
    toeic_progress: 78,
    jlpt_progress: 42,
    total_quizzes: 1482,
    mastered_words: 856,
    global_percentile: 92,
    trophies: 12,
    radar_points: '50,15 84,40 68,80 35,78 20,35',
    daily_reminder: true,
    new_content_notification: true
};

let memoryVocabulary = [
    {
        id: 1,
        word: 'Perspicacious',
        pos: 'Adj.',
        pron: '/ˌpɜː.spɪˈkeɪ.ʃəs/',
        meaning: '有洞察力的，聰穎的',
        sentence: 'He is perspicacious enough to realize that things were not as they seemed.'
    },
    {
        id: 2,
        word: 'Resilience',
        pos: 'Noun',
        pron: '/rɪˈzɪl.jəns/',
        meaning: '恢復力，韌性',
        sentence: "The plant's resilience allowed it to survive the harsh winter conditions."
    },
    {
        id: 3,
        word: 'Enigma',
        pos: 'Noun',
        pron: '/ɪˈnɪɡ.mə/',
        meaning: '謎，難以理解的事物',
        sentence: 'The disappearance of the ancient civilization remains an enigma to archaeologists.'
    }
];

const memoryQuizzes = [
    // English (TOEIC)
    {
        id: 1,
        language: 'en',
        question: "The new software update is designed to make the system more ------- to user commands.",
        options: ["(A) response", "(B) responsive", "(C) responsively", "(D) respondent"],
        correct: 1
    },
    {
        id: 2,
        language: 'en',
        question: "Employees are reminded that all vacation requests must be submitted ------- writing to the HR department.",
        options: ["(A) in", "(B) by", "(C) to", "(D) with"],
        correct: 0
    },
    {
        id: 3,
        language: 'en',
        question: "The marketing director presented a highly ------- strategy for the upcoming product launch.",
        options: ["(A) innovate", "(B) innovation", "(C) innovative", "(D) innovatively"],
        correct: 2
    },
    // Japanese (JLPT)
    {
        id: 4,
        language: 'jp',
        question: "このプロジェクトは、皆さんの協力＿＿＿＿成功しないでしょう。",
        options: ["(A) なしには", "(B) なしでは", "(C) なしから", "(D) なしでも"],
        correct: 0
    },
    {
        id: 5,
        language: 'jp',
        question: "山田さんはいつも約束の時間に遅れる。今日は＿＿＿＿遅れずに来るだろうか。",
        options: ["(A) ぜひとも", "(B) はたして", "(C) かならず", "(D) たしかに"],
        correct: 1
    },
    // Korean (TOPIK)
    {
        id: 6,
        language: 'kr',
        question: "내일은 비가 _______ 우산을 가져가세요.",
        options: ["(A) 오니까", "(B) 올 테니까", "(C) 오면서", "(D) 오더라도"],
        correct: 1
    }
];

let memoryLibrary = [
    { id: 1, volume_name: '模擬真題考卷 Vol. 1', status: 'complete', score: 985, total_score: 990, total_questions: 200, time_limit: '120m' },
    { id: 2, volume_name: '模擬真題考卷 Vol. 2', status: 'incomplete', score: null, total_score: 990, total_questions: 200, time_limit: '120m' },
    { id: 3, volume_name: '模擬真題考卷 Vol. 3', status: 'locked', score: null, total_score: 990, total_questions: 200, time_limit: '120m' }
];

const memoryExplanations = [
    {
        id: 1,
        library_id: 1,
        error_type: '錯誤題型：文法',
        question: '1. The new software update is designed to make the system more ------- to user commands.',
        options: ['response', 'responsive (正解)', 'responsively (您的作答)'],
        correct_option: 'B',
        correct_text: 'responsive (正解)',
        user_option: 'C',
        user_text: 'responsively (您的作答)',
        note: '這裡需要一個形容詞來修飾 the system。make the system + 形容詞 (使系統變得...)。<br>- response (名詞) 回應<br>- <span class="text-primary font-bold bg-primary-fixed px-1">responsive (形容詞) 反應靈敏的</span><br>- responsively (副詞) 反應變捷地'
    }
];

// ----------------------------------------------------
// REST API ROUTES
// ----------------------------------------------------

// 1. GET User Profile
app.get('/api/profile', async (req, res) => {
    if (supabase) {
        try {
            const { data, error } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', 'default-user')
                .single();
            
            if (error) throw error;
            return res.json(data);
        } catch (err) {
            console.error('[DB Error] Fetching profile:', err.message);
            // Fall back to memory on error
        }
    }
    return res.json(memoryProfile);
});

// 2. POST Save User Settings (target language & notifications)
app.post('/api/profile/settings', async (req, res) => {
    const { targetLanguage, dailyReminder, newContentNotification } = req.body;
    
    // Updates
    const updates = {};
    if (targetLanguage !== undefined) updates.target_language = targetLanguage;
    if (dailyReminder !== undefined) updates.daily_reminder = dailyReminder;
    if (newContentNotification !== undefined) updates.new_content_notification = newContentNotification;

    if (supabase) {
        try {
            const { data, error } = await supabase
                .from('profiles')
                .update(updates)
                .eq('id', 'default-user')
                .select()
                .single();
            
            if (error) throw error;
            return res.json({ success: true, profile: data });
        } catch (err) {
            console.error('[DB Error] Updating settings:', err.message);
            // Fall back to memory update
        }
    }

    // Fallback memory update
    if (targetLanguage !== undefined) memoryProfile.target_language = targetLanguage;
    if (dailyReminder !== undefined) memoryProfile.daily_reminder = dailyReminder;
    if (newContentNotification !== undefined) memoryProfile.new_content_notification = newContentNotification;
    
    return res.json({ success: true, profile: memoryProfile });
});

// 3. GET Vocabulary List
app.get('/api/vocabulary', async (req, res) => {
    if (supabase) {
        try {
            const { data, error } = await supabase
                .from('vocabulary')
                .select('*')
                .order('created_at', { ascending: false });
            
            if (error) throw error;
            return res.json(data);
        } catch (err) {
            console.error('[DB Error] Fetching vocabulary:', err.message);
        }
    }
    return res.json(memoryVocabulary);
});

// 4. POST Create Vocabulary Word
app.post('/api/vocabulary', async (req, res) => {
    const { word, pos, pron, meaning, sentence } = req.body;
    
    if (!word || !meaning) {
        return res.status(400).json({ error: 'Word and Meaning are required fields.' });
    }

    const newWord = {
        word,
        pos: pos || 'Noun',
        pron: pron || '',
        meaning,
        sentence: sentence || '',
    };

    if (supabase) {
        try {
            const { data, error } = await supabase
                .from('vocabulary')
                .insert([{ ...newWord, user_id: 'default-user' }])
                .select()
                .single();
            
            if (error) throw error;
            return res.status(201).json(data);
        } catch (err) {
            console.error('[DB Error] Adding vocabulary:', err.message);
            return res.status(500).json({ error: err.message });
        }
    }

    // Memory Fallback
    const createdWord = {
        id: Date.now(),
        user_id: 'default-user',
        ...newWord,
        created_at: new Date().toISOString()
    };
    memoryVocabulary.unshift(createdWord);
    return res.status(201).json(createdWord);
});

// 5. GET Quiz Questions by Target Language
app.get('/api/quizzes', async (req, res) => {
    const lang = req.query.lang || 'en';
    
    if (supabase) {
        try {
            const { data, error } = await supabase
                .from('quizzes')
                .select('*')
                .eq('language', lang)
                .order('id', { ascending: true });
            
            if (error) throw error;
            return res.json(data);
        } catch (err) {
            console.error('[DB Error] Fetching quizzes:', err.message);
        }
    }

    // Fallback Memory Filtering
    const filteredQuizzes = memoryQuizzes.filter(q => q.language === lang);
    return res.json(filteredQuizzes);
});

// 6. POST Submit Quiz Answers / Record Session
app.post('/api/quizzes/submit', (req, res) => {
    const { answers } = req.body;
    
    // In this simulation, we'll increment the user's completed quiz count
    if (supabase) {
        // Run update query on supabase (increment total_quizzes counter)
        supabase.rpc('increment_total_quizzes', { user_id: 'default-user' })
            .then(({ error }) => {
                if (error) {
                    // If RPC fails, try manual update
                    supabase.from('profiles').select('total_quizzes').eq('id', 'default-user').single()
                        .then(({ data }) => {
                            if (data) {
                                supabase.from('profiles').update({ total_quizzes: data.total_quizzes + 1 }).eq('id', 'default-user').then(() => {});
                            }
                        });
                }
            });
    } else {
        memoryProfile.total_quizzes += 1;
    }
    
    return res.json({ success: true, message: 'Quiz session submitted successfully.' });
});

// 7. GET Library Exam Papers
app.get('/api/library', async (req, res) => {
    if (supabase) {
        try {
            const { data, error } = await supabase
                .from('library')
                .select('*')
                .order('id', { ascending: true });
            
            if (error) throw error;
            return res.json(data);
        } catch (err) {
            console.error('[DB Error] Fetching library exams:', err.message);
        }
    }
    return res.json(memoryLibrary);
});

// 8. GET Detailed Corrections and Explanations for Exam Volumes
app.get('/api/library/:id/explanations', async (req, res) => {
    const libraryId = parseInt(req.params.id);
    
    if (supabase) {
        try {
            const { data, error } = await supabase
                .from('explanations')
                .select('*')
                .eq('library_id', libraryId)
                .order('id', { ascending: true });
            
            if (error) throw error;
            return res.json(data);
        } catch (err) {
            console.error('[DB Error] Fetching explanations:', err.message);
        }
    }

    // Fallback Memory Filtering
    const filteredExplanations = memoryExplanations.filter(exp => exp.library_id === libraryId);
    return res.json(filteredExplanations);
});

// Catch-all route to redirect back to homepage
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'Unilang-main', 'index.html'));
});

// Export for Vercel
module.exports = app;

// Start Server only if not in a serverless environment
if (process.env.NODE_ENV !== 'production' || !process.env.VERCEL) {
    app.listen(PORT, () => {
        console.log(`===========================================================`);
        console.log(` UniLang Backend Server is successfully running!`);
        console.log(` Serving Web Client at: http://localhost:${PORT}`);
        console.log(` Environment Mode: ${supabase ? 'SUPABASE CLOUD' : 'LOCAL FALLBACK'}`);
        console.log(`===========================================================`);
    });
}

