// アプリケーションの状態管理
class BuzzNyanApp {
    constructor() {
        this.prompts = new Map();
        this.currentPrompt = null;
        this.isGenerating = false;
        this.currentLanguage = localStorage.getItem('app-language') || 'en';
        this.translations = {
            ja: {
                title: '🐱 バズにゃん - ソーシャルメディア投稿生成ツール',
                subtitle: 'AIを活用したソーシャルメディア投稿生成ツール',
                prompt_management: 'プロンプト管理',
                upload_prompt: 'プロンプトファイルをアップロード',
                prompt_select: '使用するプロンプト:',
                default_sns_thread: 'デフォルト (SNSスレッド投稿)',
                customr_sns_thread: 'カスタム',
                prompt_preview: 'プロンプトプレビュー',
                generation_settings: '生成設定',
                api_key_label: 'Gemini API キー:',
                api_key_placeholder: 'AIzaSy...',
                user_input_label: 'ユーザー入力:',
                user_input_placeholder: 'メイントピック、投稿の目的、トーン&マナー、ターゲット読者層、プラットフォーム、投稿数を入力してください...\n\n例:\nメイントピック: フリーランスが仕事で使うべきAIツール5選\n投稿の目的: ブログ記事を読んでもらう\nトーン&マナー: 専門家として、信頼できる口調で\nターゲット読者層: 駆け出しのWebデザイナー\nプラットフォーム: X (旧Twitter)\n投稿数: 5個',
                generate_post: '投稿を生成',
                clear: 'クリア',
                preview_title: '生成結果プレビュー',
                copy: 'コピー',
                download: 'ダウンロード',
                generating: '投稿を生成中...',
                empty_state: '生成ボタンを押すと、ここに投稿プレビューが表示されます',
                footer_text: '© 2024 Buzz Nyan. Powered by Google Gemini AI.',
                // エラーメッセージと通知
                error_api_key: 'API キーを入力してください',
                error_user_input: 'ユーザー入力を入力してください',
                error_prompt_select: 'プロンプトを選択してください',
                error_generation: '投稿の生成中にエラーが発生しました',
                success_copy: 'クリップボードにコピーしました',
                error_copy: 'コピーに失敗しました',
                success_download: 'ファイルをダウンロードしました',
                error_download: 'ダウンロードする内容がありません',
                posts_generated: '件の投稿が生成されました',
                error_no_content: '内容がありません'
            },
            en: {
                title: '🐱 Buzz Nyan - Social Media Post Generator',
                subtitle: 'AI-powered social media post generation tool',
                prompt_management: 'Prompt Management',
                upload_prompt: 'Upload Prompt File',
                prompt_select: 'Select Prompt:',
                default_sns_thread: 'Default (SNS Thread Posts)',
                customr_sns_thread: 'custom',
                prompt_preview: 'Prompt Preview',
                generation_settings: 'Generation Settings',
                api_key_label: 'Gemini API Key:',
                api_key_placeholder: 'AIzaSy...',
                user_input_label: 'User Input:',
                user_input_placeholder: 'Please enter main topic, purpose, tone & manner, target audience, platform, and number of posts...\n\nExample:\nMain Topic: Top 5 AI Tools Freelancers Should Use\nPurpose: Drive traffic to blog article\nTone & Manner: Expert, trustworthy tone\nTarget Audience: Beginner web designers\nPlatform: X (formerly Twitter)\nNumber of Posts: 5',
                generate_post: 'Generate Post',
                clear: 'Clear',
                preview_title: 'Generated Result Preview',
                copy: 'Copy',
                download: 'Download',
                generating: 'Generating post...',
                empty_state: 'Press the generate button to see the post preview here',
                footer_text: '© 2024 Buzz Nyan. Powered by Google Gemini AI.',
                // Error messages and notifications
                error_api_key: 'Please enter API key',
                error_user_input: 'Please enter user input',
                error_prompt_select: 'Please select a prompt',
                error_generation: 'An error occurred while generating posts',
                success_copy: 'Copied to clipboard',
                error_copy: 'Failed to copy',
                success_download: 'File downloaded',
                error_download: 'No content to download',
                posts_generated: ' posts generated',
                error_no_content: 'No content available'
            }
        };
        this.init();
    }

    init() {
        this.loadDefaultPrompt();
        this.bindEvents();
        this.loadSavedApiKey();
        this.initializeLanguage();
    }

    // 言語初期化
    initializeLanguage() {
        document.getElementById('languageSelect').value = this.currentLanguage;
        this.applyTranslations();
    }

    // 言語変更
    changeLanguage(language) {
        this.currentLanguage = language;
        localStorage.setItem('app-language', language);
        this.applyTranslations();
        // 言語変更時にデフォルトプロンプトを再読み込み
        this.loadDefaultPrompt();
    }

    // 翻訳適用
    applyTranslations() {
        const translations = this.translations[this.currentLanguage];
        
        // data-i18n属性を持つ要素を翻訳
        document.querySelectorAll('[data-i18n]').forEach(element => {
            const key = element.getAttribute('data-i18n');
            if (translations[key]) {
                element.textContent = translations[key];
            }
        });

        // placeholder属性を持つ要素を翻訳
        document.querySelectorAll('[data-i18n-placeholder]').forEach(element => {
            const key = element.getAttribute('data-i18n-placeholder');
            if (translations[key]) {
                element.placeholder = translations[key];
            }
        });
    }

    // デフォルトプロンプトの読み込み
    async loadDefaultPrompt() {
        try {
            // 言語に応じてプロンプトファイルを選択
            const promptFile = this.currentLanguage === 'en' ? 'default-prompt-en.txt' : 'default-prompt.txt';
            
            // プロンプトファイルを読み込み
            const response = await fetch(promptFile);
            if (!response.ok) {
                throw new Error(`Failed to load prompt file: ${promptFile}`);
            }
            
            const promptContent = await response.text();
            
            // プロンプト名も言語に応じて設定
            const promptName = this.currentLanguage === 'en' 
                ? 'Default (SNS Thread Posts)' 
                : 'デフォルト (SNSスレッド投稿)';
            
            this.prompts.set('default', {
                name: promptName,
                content: promptContent
            });
            
            this.currentPrompt = 'default';
            this.updatePromptPreview();
            this.updatePromptSelector();
            
        } catch (error) {
            console.error('Error loading default prompt:', error);
            // フォールバック: ハードコードされたプロンプトを使用
            this.loadFallbackPrompt();
        }
    }

    // フォールバックプロンプト（ファイル読み込みに失敗した場合）
    loadFallbackPrompt() {
        const defaultPrompt = this.currentLanguage === 'en' ? 
            this.getEnglishFallbackPrompt() : this.getJapaneseFallbackPrompt();
        
        const promptName = this.currentLanguage === 'en' 
            ? 'Default (SNS Thread Posts)' 
            : 'デフォルト (SNSスレッド投稿)';
        
        this.prompts.set('default', {
            name: promptName,
            content: defaultPrompt
        });
        
        this.currentPrompt = 'default';
        this.updatePromptPreview();
        this.updatePromptSelector();
    }

    // 日本語フォールバックプロンプト
    getJapaneseFallbackPrompt() {
        return `# 命令書: SNS用のスレッド投稿を生成せよ

以下の\`<ユーザー入力>\`セクションで指定された情報に基づき、\`<構成とスタイルの要件>\`に従って、一連のSNSスレッド投稿を作成してください。

---

### <ユーザー入力>

**1. メイントピック / 最も伝えたい主張:**
[例: 「フリーランスが仕事で使うべきAIツール5選」]

**2. 投稿の目的 / 読者にしてほしい行動(CTA):**
[例: 「プロフィール欄のリンクからブログ記事を読んでもらう」「いいねとリポストをしてもらう」「他のオススメツールをコメントで教えてもらう」]

**3. トーン＆マナー:**
[例: 「専門家として、信頼できる口調で」「友人みたいに、カジュアルで親しみやすく」「ユーモアを交えながら面白く」]

**4. ターゲット読者層:**
[例: 「駆け出しのWebデザイナー」「マーケティング担当者」「副業を探している会社員」]

**5. 投稿するプラットフォーム:**
[X (旧Twitter) / Threads / LinkedIn]

**6. 投稿数:**
[スレッド全体の投稿数。例: 5個]

---

### <構成とスタイルの要件>

**1. 全体構成:**
* **投稿1 (フック):** 読者の興味を引き、スレッド全体を読むメリットを提示する。結論を匂わせたり、問いを投げかける形で始めること。「なぜ〇〇なのか？」「実は〇〇でした」のような引きのある言葉を使う。
* **投稿2~(N-1) (ボディ):** メイントピックの要点を1投稿につき1つずつ、分かりやすく解説する。リスト形式の場合は、ナンバリング（例: 1/5）を明確に入れる。各投稿の最後に、次の投稿への期待感を煽る一文を入れる（例: 「次はもっと驚きの…」「でも、一番重要なのは次です」）。
* **投稿N (結論 & CTA):** スレッド全体の要約、最も伝えたかった主張を再度強調する。最後に\`<ユーザー入力>\`で指定された「読者にしてほしい行動(CTA)」を明確に記述する。

**2. スタイルと表現:**
* **読みやすさ:** 1文を短くし、適度な改行や箇条書きを用いて視覚的に読みやすくすること。
* **エンゲージメント:** ターゲット読者が共感するような言葉を選ぶ。必要に応じて絵文字を効果的に使用するが、トーン＆マナーに合わせること。
* **ハッシュタグ:** 関連性の高いハッシュタグを最後の投稿に3〜5個程度含めること。
* **文字数:** 各プラットフォームの文字数制限を厳守すること。（特にXの場合は1投稿140字以内）

**3. アウトプット形式:**
* 生成するスレッドは、投稿ごとに番号（[1/N], [2/N]...）を振って明確に区切ること。
* ユーザーがコピー＆ペーストしやすいように、投稿ごとの間に空行を1行だけ入れること。`;
    }

    // 英語フォールバックプロンプト
    getEnglishFallbackPrompt() {
        return `# Instructions: Generate Social Media Thread Posts

Based on the information specified in the \`<User Input>\` section below, create a series of social media thread posts following the \`<Structure and Style Requirements>\`.

---

### <User Input>

**1. Main Topic / Key Message:**
[Example: "Top 5 AI Tools Every Freelancer Should Use"]

**2. Post Purpose / Call to Action (CTA):**
[Example: "Read the blog article via the link in my profile", "Like and repost this thread", "Share your recommended tools in the comments"]

**3. Tone & Manner:**
[Example: "Professional and trustworthy as an expert", "Casual and friendly like a friend", "Entertaining with humor"]

**4. Target Audience:**
[Example: "Beginner web designers", "Marketing professionals", "Office workers looking for side hustles"]

**5. Platform:**
[X (formerly Twitter) / Threads / LinkedIn]

**6. Number of Posts:**
[Total number of posts in the thread. Example: 5 posts]

---

### <Structure and Style Requirements>

**1. Overall Structure:**
* **Post 1 (Hook):** Capture readers' interest and present the benefits of reading the entire thread. Start with hints at the conclusion or pose a question. Use engaging phrases like "Why is ○○?" or "It turns out ○○".
* **Posts 2~(N-1) (Body):** Explain one key point of the main topic per post in an easy-to-understand manner. For list formats, clearly include numbering (e.g., 1/5). End each post with a sentence that builds anticipation for the next post (e.g., "Next is even more surprising...", "But the most important part is next").
* **Post N (Conclusion & CTA):** Summarize the entire thread and re-emphasize the key message you wanted to convey. Clearly state the "Call to Action" specified in \`<User Input>\`.

**2. Style and Expression:**
* **Readability:** Keep sentences short and use appropriate line breaks and bullet points for visual readability.
* **Engagement:** Choose words that resonate with your target audience. Use emojis effectively when appropriate, but match the tone and manner.
* **Hashtags:** Include 3-5 relevant hashtags in the final post.
* **Character Count:** Strictly adhere to each platform's character limits (especially for X, keep each post within 140 characters).

**3. Output Format:**
* Number each post in the generated thread clearly ([1/N], [2/N]...) to separate them distinctly.
* Include exactly one blank line between posts to make it easy for users to copy and paste.

---`;
    }

    // イベントリスナーの設定
    bindEvents() {
        // 言語選択
        document.getElementById('languageSelect').addEventListener('change', (e) => {
            this.changeLanguage(e.target.value);
        });

        // プロンプトファイルアップロード
        document.getElementById('promptFile').addEventListener('change', (e) => {
            this.handleFileUpload(e);
        });

        // プロンプト選択
        document.getElementById('promptSelect').addEventListener('change', (e) => {
            this.selectPrompt(e.target.value);
        });

        // 生成ボタン
        document.getElementById('generateBtn').addEventListener('click', () => {
            this.generatePosts();
        });

        // クリアボタン
        document.getElementById('clearBtn').addEventListener('click', () => {
            this.clearForm();
        });

        // コピーボタン
        document.getElementById('copyBtn').addEventListener('click', () => {
            this.copyToClipboard();
        });

        // ダウンロードボタン
        document.getElementById('downloadBtn').addEventListener('click', () => {
            this.downloadResult();
        });

        // APIキーの保存
        document.getElementById('apiKey').addEventListener('input', (e) => {
            this.saveApiKey(e.target.value);
        });
    }

    // ファイルアップロード処理
    async handleFileUpload(event) {
        const file = event.target.files[0];
        if (!file) return;

        try {
            const content = await this.readFile(file);
            const fileName = file.name.replace(/\.[^/.]+$/, ""); // 拡張子を除去
            const promptId = `custom_${Date.now()}`;
            
            this.prompts.set(promptId, {
                name: `${fileName} ${this.translations[this.customr_sns_thread]}`,
                content: content
            });

            this.updatePromptSelector();
            this.selectPrompt(promptId);
            
            this.showNotification('プロンプトファイルが正常にアップロードされました', 'success');
        } catch (error) {
            this.showNotification('ファイルの読み込みに失敗しました', 'error');
            console.error('File upload error:', error);
        }
    }

    // ファイル読み込み
    readFile(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => resolve(e.target.result);
            reader.onerror = (e) => reject(e);
            reader.readAsText(file);
        });
    }

    // プロンプトセレクターの更新
    updatePromptSelector() {
        const select = document.getElementById('promptSelect');
        select.innerHTML = '';
        
        this.prompts.forEach((prompt, id) => {
            const option = document.createElement('option');
            option.value = id;
            option.textContent = prompt.name;
            select.appendChild(option);
        });
    }

    // プロンプト選択
    selectPrompt(promptId) {
        this.currentPrompt = promptId;
        document.getElementById('promptSelect').value = promptId;
        this.updatePromptPreview();
    }

    // プロンプトプレビューの更新
    updatePromptPreview() {
        const preview = document.getElementById('promptPreview');
        const translations = this.translations[this.currentLanguage];
        if (this.currentPrompt && this.prompts.has(this.currentPrompt)) {
            const prompt = this.prompts.get(this.currentPrompt);
            preview.textContent = prompt.content;
        } else {
            preview.textContent = translations.error_prompt_select;
        }
    }

    // 投稿生成
    async generatePosts() {
        const apiKey = document.getElementById('apiKey').value.trim();
        const userInput = document.getElementById('userInput').value.trim();
        const translations = this.translations[this.currentLanguage];

        if (!apiKey) {
            this.showNotification(translations.error_api_key, 'error');
            return;
        }

        if (!userInput) {
            this.showNotification(translations.error_user_input, 'error');
            return;
        }

        if (!this.currentPrompt || !this.prompts.has(this.currentPrompt)) {
            this.showNotification(translations.error_prompt_select, 'error');
            return;
        }

        this.setGenerating(true);

        try {
            const prompt = this.prompts.get(this.currentPrompt);
            const fullPrompt = `${prompt.content}\n\n---\n\n### ユーザー入力:\n${userInput}`;
            
            const result = await this.callGeminiAPI(apiKey, fullPrompt);
            this.displayResult(result);
        } catch (error) {
            this.showNotification(`${translations.error_generation}: ${error.message}`, 'error');
            console.error('Generation error:', error);
        } finally {
            this.setGenerating(false);
        }
    }

    // Gemini API呼び出し
    async callGeminiAPI(apiKey, prompt) {
        // JSON形式での出力を要求するプロンプトを追加
        const jsonPrompt = `${prompt}

重要: 生成結果は以下のJSON形式で出力してください：
{
  "posts": [
    {
      "id": 1,
      "content": "投稿内容1",
      "hashtags": ["#タグ1", "#タグ2"]
    },
    {
      "id": 2,
      "content": "投稿内容2",
      "hashtags": ["#タグ3", "#タグ4"]
    }
  ]
}

JSON形式以外の文字は一切含めないでください。`;

        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                contents: [{
                    parts: [{
                        text: jsonPrompt
                    }]
                }],
                generationConfig: {
                    temperature: 0.7,
                    topK: 40,
                    topP: 0.95,
                    maxOutputTokens: 2048,
                }
            })
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.error?.message || `HTTP ${response.status}: ${response.statusText}`);
        }

        const data = await response.json();
        console.log('API Response:', data); // デバッグ用
        
        // レスポンス構造の確認と安全な取得
        let text = '';
        if (data.candidates && data.candidates.length > 0) {
            const candidate = data.candidates[0];
            if (candidate.content && candidate.content.parts && candidate.content.parts.length > 0) {
                text = candidate.content.parts[0].text;
            } else if (candidate.text) {
                text = candidate.text;
            }
        }
        
        if (!text) {
            throw new Error('APIから有効な応答が得られませんでした');
        }

        return text;
    }

    // 結果表示
    displayResult(result) {
        const previewResult = document.getElementById('previewResult');
        const translations = this.translations[this.currentLanguage];
        
        try {
            // JSON形式の結果を解析
            const parsedResult = this.parseJSONResult(result);
            
            if (!parsedResult || !parsedResult.posts || parsedResult.posts.length === 0) {
                // JSON解析に失敗した場合は従来の方法で表示
                this.displayLegacyResult(result, previewResult);
                return;
            }

            // JSON形式で構造化表示
            const postsHTML = parsedResult.posts.map((post, index) => {
                const hashtagsHTML = post.hashtags && post.hashtags.length > 0 
                    ? `<div class="post-hashtags">${post.hashtags.map(tag => `<span class="hashtag">${this.escapeHtml(tag)}</span>`).join('')}</div>`
                    : '';
                
                const copyButtonText = this.currentLanguage === 'ja' ? 'コピー' : 'Copy';
                
                return `
                    <div class="post-item">
                        <div class="post-header">
                            <span class="post-number">${index + 1}/${parsedResult.posts.length}</span>
                            <span class="post-id">ID: ${post.id}</span>
                            <button class="post-copy-btn" data-post-index="${index}" title="${copyButtonText}">
                                <span class="material-icons">content_copy</span>
                                ${copyButtonText}
                            </button>
                        </div>
                        <div class="post-content">${this.escapeHtml(post.content)}</div>
                        ${hashtagsHTML}
                    </div>
                `;
            }).join('');

            previewResult.innerHTML = `
                <div class="generated-posts">
                    <div class="posts-summary">
                        <span class="material-icons">auto_awesome</span>
                        <span>${parsedResult.posts.length}${translations.posts_generated}</span>
                    </div>
                    ${postsHTML}
                </div>
            `;

            // 成功通知を表示
            this.showNotification(`${parsedResult.posts.length}${translations.posts_generated}`, 'success');

            // ボタンを有効化
            document.getElementById('copyBtn').disabled = false;
            document.getElementById('downloadBtn').disabled = false;

            // 個別投稿のコピーボタンにイベントリスナーを追加
            document.querySelectorAll('.post-copy-btn').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const postIndex = parseInt(e.currentTarget.getAttribute('data-post-index'));
                    this.copyIndividualPost(postIndex);
                });
            });

            // 結果を保存（JSON形式と元のテキスト両方）
            this.lastGeneratedResult = result;
            this.lastParsedResult = parsedResult;
            
        } catch (error) {
            console.error('Result display error:', error);
            this.displayLegacyResult(result, previewResult);
        }
    }

    // JSON結果の解析
    parseJSONResult(result) {
        try {
            // JSONの開始と終了を見つける
            const jsonStart = result.indexOf('{');
            const jsonEnd = result.lastIndexOf('}');
            
            if (jsonStart === -1 || jsonEnd === -1) {
                return null;
            }
            
            const jsonString = result.substring(jsonStart, jsonEnd + 1);
            return JSON.parse(jsonString);
        } catch (error) {
            console.error('JSON parsing error:', error);
            return null;
        }
    }

    // 従来形式での表示（フォールバック）
    displayLegacyResult(result, previewResult) {
        const posts = this.parsePosts(result);
        
        if (posts.length === 0) {
            previewResult.innerHTML = `
                <div class="empty-state">
                    <span class="material-icons">error_outline</span>
                    <p>投稿の解析に失敗しました</p>
                </div>
            `;
            return;
        }

        const postsHTML = posts.map((post, index) => `
            <div class="post-item">
                <div class="post-header">
                    <span class="post-number">${index + 1}/${posts.length}</span>
                </div>
                <div class="post-content">${this.escapeHtml(post)}</div>
            </div>
        `).join('');

        previewResult.innerHTML = `
            <div class="generated-posts">
                ${postsHTML}
            </div>
        `;

        // ボタンを有効化
        document.getElementById('copyBtn').disabled = false;
        document.getElementById('downloadBtn').disabled = false;

        // 結果を保存
        this.lastGeneratedResult = result;
    }

    // 投稿の解析
    parsePosts(text) {
        // [1/N], [2/N] などのパターンで分割
        const posts = [];
        const lines = text.split('\n');
        let currentPost = '';
        let inPost = false;

        for (const line of lines) {
            // 投稿番号のパターンを検出
            if (line.match(/^\[\d+\/\d+\]/)) {
                if (currentPost.trim()) {
                    posts.push(currentPost.trim());
                }
                currentPost = line;
                inPost = true;
            } else if (inPost) {
                if (line.trim() === '' && currentPost.trim()) {
                    // 空行で投稿終了
                    posts.push(currentPost.trim());
                    currentPost = '';
                    inPost = false;
                } else {
                    currentPost += '\n' + line;
                }
            }
        }

        // 最後の投稿を追加
        if (currentPost.trim()) {
            posts.push(currentPost.trim());
        }

        // パターンが見つからない場合は、段落で分割
        if (posts.length === 0) {
            const paragraphs = text.split('\n\n').filter(p => p.trim());
            return paragraphs;
        }

        return posts;
    }

    // HTML エスケープ
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // 生成状態の設定
    setGenerating(isGenerating) {
        this.isGenerating = isGenerating;
        const generateBtn = document.getElementById('generateBtn');
        const loadingIndicator = document.getElementById('loadingIndicator');
        const previewResult = document.getElementById('previewResult');

        if (isGenerating) {
            generateBtn.disabled = true;
            generateBtn.innerHTML = '<span class="material-icons">hourglass_empty</span>生成中...';
            loadingIndicator.style.display = 'flex';
            previewResult.style.display = 'none';
        } else {
            generateBtn.disabled = false;
            generateBtn.innerHTML = '<span class="material-icons">auto_awesome</span>投稿を生成';
            loadingIndicator.style.display = 'none';
            previewResult.style.display = 'block';
        }
    }

    // フォームクリア
    clearForm() {
        document.getElementById('userInput').value = '';
        document.getElementById('previewResult').innerHTML = `
            <div class="empty-state">
                <span class="material-icons">post_add</span>
                <p>生成ボタンを押すと、ここに投稿プレビューが表示されます</p>
            </div>
        `;
        document.getElementById('copyBtn').disabled = true;
        document.getElementById('downloadBtn').disabled = true;
        this.lastGeneratedResult = null;
    }

    // 個別投稿をコピー
    async copyIndividualPost(postIndex) {
        const translations = this.translations[this.currentLanguage];
        
        if (!this.lastParsedResult || !this.lastParsedResult.posts || !this.lastParsedResult.posts[postIndex]) {
            this.showNotification(translations.error_no_content, 'error');
            return;
        }

        const post = this.lastParsedResult.posts[postIndex];
        let copyText = post.content;
        
        // ハッシュタグがある場合は追加
        if (post.hashtags && post.hashtags.length > 0) {
            copyText += `\n\n${post.hashtags.join(' ')}`;
        }

        try {
            await navigator.clipboard.writeText(copyText);
            this.showNotification(translations.success_copy, 'success');
        } catch (error) {
            // フォールバック: テキストエリアを使用
            const textArea = document.createElement('textarea');
            textArea.value = copyText;
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
            this.showNotification(translations.success_copy, 'success');
        }
    }

    // クリップボードにコピー
    async copyToClipboard() {
        const translations = this.translations[this.currentLanguage];
        
        if (!this.lastGeneratedResult) {
            this.showNotification(translations.error_no_content, 'error');
            return;
        }

        try {
            let copyText = this.lastGeneratedResult;
            
            // JSON形式の場合は読みやすい形式に変換
            if (this.lastParsedResult && this.lastParsedResult.posts) {
                const postLabel = this.currentLanguage === 'ja' ? '投稿' : 'Post';
                copyText = this.lastParsedResult.posts.map((post, index) => {
                    let postText = `【${postLabel} ${index + 1}/${this.lastParsedResult.posts.length}】\n${post.content}`;
                    if (post.hashtags && post.hashtags.length > 0) {
                        postText += `\n\n${post.hashtags.join(' ')}`;
                    }
                    return postText;
                }).join('\n\n---\n\n');
            }
            
            await navigator.clipboard.writeText(copyText);
            this.showNotification(translations.success_copy, 'success');
        } catch (error) {
            // フォールバック: テキストエリアを使用
            const textArea = document.createElement('textarea');
            textArea.value = this.lastGeneratedResult;
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
            this.showNotification(translations.success_copy, 'success');
        }
    }

    // 結果をダウンロード
    downloadResult() {
        const translations = this.translations[this.currentLanguage];
        
        if (!this.lastGeneratedResult) {
            this.showNotification(translations.error_download, 'error');
            return;
        }

        let downloadContent = this.lastGeneratedResult;
        let filename = `buzz-nyan-posts-${new Date().toISOString().slice(0, 10)}`;
        
        // JSON形式の場合は構造化されたテキストとJSONの両方を提供
        if (this.lastParsedResult && this.lastParsedResult.posts) {
            const postLabel = this.currentLanguage === 'ja' ? '投稿' : 'Post';
            const hashtagLabel = this.currentLanguage === 'ja' ? 'ハッシュタグ' : 'Hashtags';
            const titleText = this.currentLanguage === 'ja' ? 'Buzz Nyan - 生成された投稿' : 'Buzz Nyan - Generated Posts';
            const dateLabel = this.currentLanguage === 'ja' ? '生成日時' : 'Generated at';
            const jsonLabel = this.currentLanguage === 'ja' ? '【JSON形式】' : '【JSON Format】';
            
            const structuredText = this.lastParsedResult.posts.map((post, index) => {
                let postText = `【${postLabel} ${index + 1}/${this.lastParsedResult.posts.length}】\n${post.content}`;
                if (post.hashtags && post.hashtags.length > 0) {
                    postText += `\n\n${hashtagLabel}: ${post.hashtags.join(' ')}`;
                }
                return postText;
            }).join('\n\n' + '='.repeat(50) + '\n\n');
            
            const dateString = this.currentLanguage === 'ja' 
                ? new Date().toLocaleString('ja-JP')
                : new Date().toLocaleString('en-US');
            
            downloadContent = `${titleText}\n${dateLabel}: ${dateString}\n\n${'='.repeat(50)}\n\n${structuredText}\n\n${'='.repeat(50)}\n\n${jsonLabel}\n${JSON.stringify(this.lastParsedResult, null, 2)}`;
        }

        const blob = new Blob([downloadContent], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${filename}.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        this.showNotification(translations.success_download, 'success');
    }

    // APIキーの保存
    saveApiKey(apiKey) {
        if (apiKey) {
            localStorage.setItem('buzz-nyan-api-key', apiKey);
        } else {
            localStorage.removeItem('buzz-nyan-api-key');
        }
    }

    // 保存されたAPIキーの読み込み
    loadSavedApiKey() {
        const savedApiKey = localStorage.getItem('buzz-nyan-api-key');
        if (savedApiKey) {
            document.getElementById('apiKey').value = savedApiKey;
        }
    }

    // 通知表示
    showNotification(message, type = 'info') {
        // 既存の通知を削除
        const existingNotification = document.querySelector('.notification');
        if (existingNotification) {
            existingNotification.remove();
        }

        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <span class="material-icons">${this.getNotificationIcon(type)}</span>
            <span>${message}</span>
            <button class="notification-close" onclick="this.parentElement.remove()">
                <span class="material-icons">close</span>
            </button>
        `;

        // スタイルを追加
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'error' ? '#EA4335' : type === 'success' ? '#34A853' : '#4285F4'};
            color: white;
            padding: 12px 16px;
            border-radius: 8px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.2);
            display: flex;
            align-items: center;
            gap: 8px;
            z-index: 1000;
            max-width: 400px;
            animation: slideIn 0.3s ease;
        `;

        document.body.appendChild(notification);

        // 自動削除
        setTimeout(() => {
            if (notification.parentElement) {
                notification.remove();
            }
        }, 5000);
    }

    getNotificationIcon(type) {
        switch (type) {
            case 'success': return 'check_circle';
            case 'error': return 'error';
            case 'warning': return 'warning';
            default: return 'info';
        }
    }
}

// アニメーションのCSS追加
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    .notification-close {
        background: none;
        border: none;
        color: inherit;
        cursor: pointer;
        padding: 0;
        margin-left: auto;
    }
`;
document.head.appendChild(style);

// アプリケーション初期化
document.addEventListener('DOMContentLoaded', () => {
    window.buzzNyanApp = new BuzzNyanApp();
});