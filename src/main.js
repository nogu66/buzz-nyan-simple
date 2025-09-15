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
                user_input_placeholder: 'Enter main topic, post purpose, tone & manner, target audience, platform, and number of posts...\n\nExample:\nMain Topic: 5 AI Tools Freelancers Should Use for Work\nPost Purpose: Get people to read the blog article\nTone & Manner: As an expert, in a trustworthy tone\nTarget Audience: Beginner web designers\nPlatform: X (formerly Twitter)\nNumber of Posts: 5',
                generate_post: 'Generate Posts',
                clear: 'Clear',
                preview_title: 'Generated Results Preview',
                copy: 'Copy',
                download: 'Download',
                generating: 'Generating posts...',
                empty_state: 'Press the generate button to display post preview here',
                footer_text: '© 2024 Buzz Nyan. Powered by Google Gemini AI.',
                // エラーメッセージと通知
                error_api_key: 'Please enter API key',
                error_user_input: 'Please enter user input',
                error_prompt_select: 'Please select a prompt',
                error_generation: 'An error occurred while generating posts',
                success_copy: 'Copied to clipboard',
                error_copy: 'Failed to copy',
                success_download: 'File downloaded',
                error_download: 'No content to download',
                posts_generated: 'posts generated',
                error_no_content: 'No content'
            }
        };
    }

    init() {
        this.initializeLanguage();
        this.loadDefaultPrompt();
        this.bindEvents();
        this.loadSavedApiKey();
    }

    initializeLanguage() {
        document.getElementById('languageSelect').value = this.currentLanguage;
        this.applyTranslations();
    }

    changeLanguage(language) {
        this.currentLanguage = language;
        localStorage.setItem('app-language', language);
        this.applyTranslations();
        this.loadDefaultPrompt();
    }

    applyTranslations() {
        const translations = this.translations[this.currentLanguage];
        document.querySelectorAll('[data-i18n]').forEach(element => {
            const key = element.getAttribute('data-i18n');
            if (translations[key]) {
                element.textContent = translations[key];
            }
        });

        // プレースホルダーの翻訳
        document.querySelectorAll('[data-i18n-placeholder]').forEach(element => {
            const key = element.getAttribute('data-i18n-placeholder');
            if (translations[key]) {
                element.placeholder = translations[key];
            }
        });
    }

    async loadDefaultPrompt() {
        try {
            const promptFile = this.currentLanguage === 'ja' ? 'default-prompt.txt' : 'default-prompt-en.txt';
            const response = await fetch(promptFile);
            if (response.ok) {
                const content = await response.text();
                this.prompts.set('default', {
                    name: this.translations[this.currentLanguage].default_sns_thread,
                    content: content.trim()
                });
            } else {
                throw new Error('Failed to load default prompt');
            }
        } catch (error) {
            console.warn('Failed to load default prompt file, using fallback:', error);
            this.loadFallbackPrompt();
        } finally {
            this.updatePromptSelector();
            if (!this.currentPrompt) {
                this.selectPrompt('default');
            }
        }
    }

    loadFallbackPrompt() {
        const fallbackContent = this.currentLanguage === 'ja' 
            ? this.getJapaneseFallbackPrompt()
            : this.getEnglishFallbackPrompt();
        
        this.prompts.set('default', {
            name: this.translations[this.currentLanguage].default_sns_thread,
            content: fallbackContent
        });
    }

    getJapaneseFallbackPrompt() {
        return `あなたは経験豊富なソーシャルメディアマーケティングの専門家です。ユーザーの入力に基づいて、魅力的で効果的なSNS投稿を作成してください。

## 指示
以下のユーザー入力を分析し、指定された条件に従って複数のSNS投稿を生成してください。

## 出力形式
必ず以下のJSON形式で出力してください：

\`\`\`json
{
  "posts": [
    {
      "content": "投稿内容1",
      "hashtags": ["#ハッシュタグ1", "#ハッシュタグ2"],
      "platform_notes": "プラットフォーム固有の注意事項"
    },
    {
      "content": "投稿内容2", 
      "hashtags": ["#ハッシュタグ1", "#ハッシュタグ2"],
      "platform_notes": "プラットフォーム固有の注意事項"
    }
  ]
}
\`\`\`

## 重要な注意事項
- 各投稿は独立して価値のある内容にしてください
- 指定されたトーン&マナーを一貫して維持してください
- ターゲット読者層に適した言葉遣いと内容にしてください
- プラットフォームの特性を考慮してください（文字数制限、ハッシュタグの使用方法など）
- ハッシュタグは関連性が高く、検索されやすいものを選んでください

## ユーザー入力
{user_input}`;
    }

    getEnglishFallbackPrompt() {
        return `You are an experienced social media marketing expert. Create engaging and effective social media posts based on user input.

## Instructions
Analyze the following user input and generate multiple social media posts according to the specified conditions.

## Output Format
Please output in the following JSON format:

\`\`\`json
{
  "posts": [
    {
      "content": "Post content 1",
      "hashtags": ["#hashtag1", "#hashtag2"],
      "platform_notes": "Platform-specific notes"
    },
    {
      "content": "Post content 2",
      "hashtags": ["#hashtag1", "#hashtag2"], 
      "platform_notes": "Platform-specific notes"
    }
  ]
}
\`\`\`

## Important Notes
- Each post should have independent value
- Maintain the specified tone and manner consistently
- Use language and content appropriate for the target audience
- Consider platform characteristics (character limits, hashtag usage, etc.)
- Choose hashtags that are highly relevant and searchable

## User Input
{user_input}`;
    }

    bindEvents() {
        // 言語選択
        document.getElementById('languageSelect').addEventListener('change', (e) => {
            this.changeLanguage(e.target.value);
        });

        // ファイルアップロード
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

        // キーボードショートカットのサポートを確実にする
        this.ensureKeyboardSupport();
    }

    ensureKeyboardSupport() {
        // 入力フィールドでのキーボードイベントを確実に有効化
        const inputs = document.querySelectorAll('input[type="text"], textarea');
        inputs.forEach(input => {
            // キーボードイベントの伝播を確実にする
            input.addEventListener('keydown', (e) => {
                // Ctrl+A (全選択), Ctrl+C (コピー), Ctrl+V (ペースト), Ctrl+X (切り取り) を確実に有効化
                if (e.ctrlKey || e.metaKey) {
                    if (['a', 'c', 'v', 'x'].includes(e.key.toLowerCase())) {
                        // これらのキーボードショートカットは常に有効にする
                        e.stopPropagation();
                        return true;
                    }
                }
            }, true);

            // コンテキストメニュー（右クリックメニュー）を有効化
            input.addEventListener('contextmenu', (e) => {
                e.stopPropagation();
                return true;
            }, true);
        });
    }

    async handleFileUpload(event) {
        const file = event.target.files[0];
        if (!file) return;

        try {
            const content = await this.readFile(file);
            const promptId = `custom_${Date.now()}`;
            this.prompts.set(promptId, {
                name: `${this.translations[this.currentLanguage].customr_sns_thread} (${file.name})`,
                content: content.trim()
            });
            
            this.updatePromptSelector();
            this.selectPrompt(promptId);
            
        } catch (error) {
            console.error('Error reading file:', error);
            this.showNotification('ファイルの読み込みに失敗しました', 'error');
        }
    }

    readFile(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => resolve(e.target.result);
            reader.onerror = (e) => reject(e);
            reader.readAsText(file);
        });
    }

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

    selectPrompt(promptId) {
        this.currentPrompt = promptId;
        document.getElementById('promptSelect').value = promptId;
        this.updatePromptPreview();
    }

    updatePromptPreview() {
        const preview = document.getElementById('promptPreview');
        if (this.currentPrompt && this.prompts.has(this.currentPrompt)) {
            const prompt = this.prompts.get(this.currentPrompt);
            preview.textContent = prompt.content;
        } else {
            preview.textContent = '';
        }
    }

    async generatePosts() {
        const apiKey = document.getElementById('apiKey').value.trim();
        const userInput = document.getElementById('userInput').value.trim();

        if (!apiKey) {
            this.showNotification(this.translations[this.currentLanguage].error_api_key, 'error');
            return;
        }

        if (!userInput) {
            this.showNotification(this.translations[this.currentLanguage].error_user_input, 'error');
            return;
        }

        if (!this.currentPrompt || !this.prompts.has(this.currentPrompt)) {
            this.showNotification(this.translations[this.currentLanguage].error_prompt_select, 'error');
            return;
        }

        this.setGenerating(true);

        try {
            const prompt = this.prompts.get(this.currentPrompt);
            const fullPrompt = prompt.content.replace('{user_input}', userInput);
            const result = await this.callGeminiAPI(apiKey, fullPrompt);
            this.displayResult(result);
            this.saveApiKey(apiKey);
        } catch (error) {
            console.error('Error generating posts:', error);
            const errorMessage = `${this.translations[this.currentLanguage].error_generation}: ${error.message}`;
            this.showNotification(errorMessage, 'error');
        } finally {
            this.setGenerating(false);
        }
    }

    async callGeminiAPI(apiKey, prompt) {
        console.log('=== API Call Debug ===');
        console.log('API Key (first 10 chars):', apiKey.substring(0, 10) + '...');
        console.log('Prompt length:', prompt.length);
        console.log('Prompt preview:', prompt.substring(0, 200) + '...');
        
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${apiKey}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                contents: [{
                    parts: [{
                        text: prompt
                    }]
                }]
            })
        });

        console.log('Response status:', response.status);
        console.log('Response ok:', response.ok);

        if (!response.ok) {
            const errorText = await response.text();
            console.error('API Error Response:', errorText);
            throw new Error(`API request failed: ${response.status} - ${errorText}`);
        }

        const data = await response.json();
        console.log('API Response data:', data);
        
        // Gemini APIのレスポンス構造を確認
        if (!data.candidates || data.candidates.length === 0) {
            console.error('No candidates in response:', data);
            throw new Error('APIレスポンスに候補が含まれていません');
        }
        
        const candidate = data.candidates[0];
        console.log('First candidate:', candidate);
        
        if (!candidate.content || !candidate.content.parts || candidate.content.parts.length === 0) {
            console.error('Invalid candidate structure:', candidate);
            throw new Error('APIレスポンスの構造が無効です');
        }
        
        const resultText = candidate.content.parts[0].text;
        console.log('Extracted result text:', resultText);
        
        return resultText;
    }

    displayResult(result) {
        const previewResult = document.getElementById('previewResult');
        
        // デバッグ用ログ
        console.log('=== API Response Debug ===');
        console.log('Raw result:', result);
        console.log('Result type:', typeof result);
        console.log('Result length:', result ? result.length : 'null');
        
        try {
            // JSONレスポンスをパース
            const parsedResult = this.parseJSONResult(result);
            console.log('Parsed result:', parsedResult);
            
            if (parsedResult) {
                console.log('Using parsed result display');
                this.displayParsedResult(parsedResult, previewResult);
                return;
            }
        } catch (error) {
            console.warn('Failed to parse as JSON, falling back to legacy parsing:', error);
        }

        // レガシー形式での表示
        console.log('Using legacy result display');
        this.displayLegacyResult(result, previewResult);
    }

    parseJSONResult(result) {
        console.log('=== JSON Parsing Debug ===');
        
        // JSONブロックを抽出
        const jsonMatch = result.match(/```json\s*([\s\S]*?)\s*```/);
        console.log('JSON block match:', jsonMatch);
        
        if (jsonMatch) {
            console.log('Found JSON block:', jsonMatch[1]);
            try {
                const parsed = JSON.parse(jsonMatch[1]);
                console.log('Successfully parsed JSON block:', parsed);
                return parsed;
            } catch (error) {
                console.warn('Failed to parse JSON block:', error);
            }
        }

        // 直接JSONとしてパース
        console.log('Trying direct JSON parse...');
        try {
            const parsed = JSON.parse(result);
            console.log('Successfully parsed direct JSON:', parsed);
            return parsed;
        } catch (error) {
            console.warn('Failed to parse as direct JSON:', error);
        }

        console.log('JSON parsing failed, returning null');
        return null;
    }

    displayParsedResult(parsedResult, previewResult) {
        if (!parsedResult.posts || !Array.isArray(parsedResult.posts)) {
            throw new Error('Invalid JSON structure: missing posts array');
        }

        let html = '<div class="posts-container">';
        
        parsedResult.posts.forEach((post, index) => {
            html += `
                <div class="post-item">
                    <div class="post-header">
                        <h3>投稿 ${index + 1}</h3>
                        <button class="copy-individual-btn" onclick="app.copyIndividualPost(${index})" title="この投稿をコピー">
                            <span class="material-icons">content_copy</span>
                        </button>
                    </div>
                    <div class="post-content">
                        <div class="post-text">${this.escapeHtml(post.content)}</div>
                        ${post.hashtags && post.hashtags.length > 0 ? 
                            `<div class="post-hashtags">${post.hashtags.map(tag => `<span class="hashtag">${this.escapeHtml(tag)}</span>`).join(' ')}</div>` 
                            : ''
                        }
                        ${post.platform_notes ? 
                            `<div class="post-notes"><strong>注意:</strong> ${this.escapeHtml(post.platform_notes)}</div>` 
                            : ''
                        }
                    </div>
                </div>
            `;
        });
        
        html += '</div>';
        previewResult.innerHTML = html;
        
        // 投稿数を表示
        this.showNotification(`${parsedResult.posts.length}${this.translations[this.currentLanguage].posts_generated}`, 'success');
    }

    displayLegacyResult(result, previewResult) {
        console.log('=== Legacy Result Display Debug ===');
        const posts = this.parsePosts(result);
        console.log('Parsed posts:', posts);
        console.log('Number of posts:', posts.length);
        
        if (posts.length === 0) {
            console.log('No posts found, displaying raw result');
            previewResult.innerHTML = `<div class="no-posts">${this.formatPostContent(result)}</div>`;
            return;
        }

        let html = '<div class="posts-container">';
        
        posts.forEach((post, index) => {
            const formattedContent = this.formatPostContent(post);
            html += `
                <div class="post-item">
                    <div class="post-header">
                        <h3>投稿 ${index + 1}</h3>
                        <button class="copy-individual-btn" onclick="app.copyIndividualPost(${index})" title="この投稿をコピー">
                            <span class="material-icons">content_copy</span>
                        </button>
                    </div>
                    <div class="post-content">
                        <div class="post-text">${formattedContent}</div>
                    </div>
                </div>
            `;
        });
        
        html += '</div>';
        previewResult.innerHTML = html;
        
        this.showNotification(`${posts.length}${this.translations[this.currentLanguage].posts_generated}`, 'success');
    }

    formatPostContent(content) {
        // HTMLエスケープ
        let formatted = this.escapeHtml(content);
        
        // 段落分割（空行で区切られた部分を段落として扱う）
        const paragraphs = formatted.split(/\n\s*\n/);
        
        if (paragraphs.length > 1) {
            // 複数段落がある場合は<p>タグで囲む
            formatted = paragraphs
                .map(p => p.trim())
                .filter(p => p.length > 0)
                .map(p => `<p>${p.replace(/\n/g, ' ')}</p>`)
                .join('');
        } else {
            // 単一段落の場合は改行を半角スペースに置換
            formatted = formatted.replace(/\n/g, ' ');
        }
        
        // ハッシュタグのスタイリング
        formatted = formatted.replace(/#([^\s<]+)/g, '<span class="hashtag">#$1</span>');
        
        // 太字のマークダウン記法を変換
        formatted = formatted.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
        
        return formatted;
    }

    parsePosts(text) {
        console.log('=== Post Parsing Debug ===');
        console.log('Input text:', text);
        
        // まず、[1/N], [2/N] 形式の投稿を探す
        const threadPattern = /\[(\d+)\/\d+\]([\s\S]*?)(?=\[\d+\/\d+\]|$)/g;
        let threadMatches = [];
        let match;
        
        while ((match = threadPattern.exec(text)) !== null) {
            threadMatches.push({
                index: parseInt(match[1]),
                content: match[2].trim()
            });
        }
        
        console.log('Thread matches found:', threadMatches);
        
        if (threadMatches.length > 1) {
            // 投稿番号順にソート
            threadMatches.sort((a, b) => a.index - b.index);
            const posts = threadMatches.map(m => m.content);
            console.log('Using thread format posts:', posts);
            return posts;
        }
        
        // 次に、番号付きリスト形式を探す
        const numberedPattern = /(?:^|\n)\s*(\d+)[\.）\)]\s*([\s\S]*?)(?=(?:\n\s*\d+[\.）\)]\s*)|$)/g;
        let numberedMatches = [];
        
        while ((match = numberedPattern.exec(text)) !== null) {
            const content = match[2].trim();
            if (content.length > 10) {
                numberedMatches.push(content);
            }
        }
        
        console.log('Numbered matches found:', numberedMatches);
        
        if (numberedMatches.length > 1) {
            console.log('Using numbered format posts:', numberedMatches);
            return numberedMatches;
        }
        
        // 段落分割を試す
        const paragraphs = text.split(/\n\s*\n+/)
            .map(p => p.trim())
            .filter(p => p.length > 20);
        
        console.log('Paragraph splits found:', paragraphs);
        
        if (paragraphs.length > 1) {
            console.log('Using paragraph format posts:', paragraphs);
            return paragraphs;
        }
        
        // 最後の手段として、改行で分割
        const lines = text.split(/\n+/)
            .map(line => line.trim())
            .filter(line => line.length > 30);
        
        console.log('Line splits found:', lines);
        
        if (lines.length > 1) {
            console.log('Using line format posts:', lines);
            return lines;
        }
        
        // 分割できない場合は全体を一つの投稿として返す
        console.log('No splitting possible, returning as single post');
        return [text.trim()];
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    setGenerating(isGenerating) {
        this.isGenerating = isGenerating;
        const generateBtn = document.getElementById('generateBtn');
        const userInput = document.getElementById('userInput');
        const apiKey = document.getElementById('apiKey');
        
        if (isGenerating) {
            generateBtn.disabled = true;
            generateBtn.innerHTML = `
                <span class="material-icons spinning">autorenew</span>
                ${this.translations[this.currentLanguage].generating}
            `;
            userInput.disabled = true;
            apiKey.disabled = true;
            
            // プレビューエリアにローディング表示
            document.getElementById('previewResult').innerHTML = `
                <div class="loading-state">
                    <span class="material-icons spinning">autorenew</span>
                    <p>${this.translations[this.currentLanguage].generating}</p>
                </div>
            `;
        } else {
            generateBtn.disabled = false;
            generateBtn.innerHTML = `
                <span class="material-icons">auto_awesome</span>
                ${this.translations[this.currentLanguage].generate_post}
            `;
            userInput.disabled = false;
            apiKey.disabled = false;
        }
    }

    clearForm() {
        document.getElementById('userInput').value = '';
        document.getElementById('previewResult').innerHTML = `
            <div class="empty-state">
                <span class="material-icons">description</span>
                <p>${this.translations[this.currentLanguage].empty_state}</p>
            </div>
        `;
    }

    async copyIndividualPost(postIndex) {
        const postItems = document.querySelectorAll('.post-item');
        if (postIndex >= 0 && postIndex < postItems.length) {
            const postItem = postItems[postIndex];
            const postText = postItem.querySelector('.post-text').textContent;
            const hashtagsElement = postItem.querySelector('.post-hashtags');
            const hashtags = hashtagsElement ? hashtagsElement.textContent : '';
            
            const fullText = hashtags ? `${postText}\n\n${hashtags}` : postText;
            
            try {
                await navigator.clipboard.writeText(fullText);
                this.showNotification(this.translations[this.currentLanguage].success_copy, 'success');
                
                // ボタンに一時的なフィードバック
                const button = postItem.querySelector('.copy-individual-btn');
                const originalIcon = button.querySelector('.material-icons').textContent;
                button.querySelector('.material-icons').textContent = 'check';
                button.style.color = '#4CAF50';
                
                setTimeout(() => {
                    button.querySelector('.material-icons').textContent = originalIcon;
                    button.style.color = '';
                }, 1000);
                
            } catch (error) {
                console.error('Failed to copy:', error);
                this.showNotification(this.translations[this.currentLanguage].error_copy, 'error');
            }
        }
    }

    async copyToClipboard() {
        const previewResult = document.getElementById('previewResult');
        const postItems = previewResult.querySelectorAll('.post-item');
        
        if (postItems.length === 0) {
            this.showNotification(this.translations[this.currentLanguage].error_no_content, 'error');
            return;
        }

        let allText = '';
        postItems.forEach((item, index) => {
            const postText = item.querySelector('.post-text').textContent;
            const hashtagsElement = item.querySelector('.post-hashtags');
            const hashtags = hashtagsElement ? hashtagsElement.textContent : '';
            
            allText += `投稿 ${index + 1}:\n${postText}`;
            if (hashtags) {
                allText += `\n${hashtags}`;
            }
            allText += '\n\n---\n\n';
        });

        try {
            await navigator.clipboard.writeText(allText.trim());
            this.showNotification(this.translations[this.currentLanguage].success_copy, 'success');
        } catch (error) {
            console.error('Failed to copy:', error);
            this.showNotification(this.translations[this.currentLanguage].error_copy, 'error');
        }
    }

    downloadResult() {
        const previewResult = document.getElementById('previewResult');
        const postItems = previewResult.querySelectorAll('.post-item');
        
        if (postItems.length === 0) {
            this.showNotification(this.translations[this.currentLanguage].error_download, 'error');
            return;
        }

        let content = 'Buzz Nyan - Generated Social Media Posts\n';
        content += '=' .repeat(50) + '\n\n';
        
        postItems.forEach((item, index) => {
            const postText = item.querySelector('.post-text').textContent;
            const hashtagsElement = item.querySelector('.post-hashtags');
            const hashtags = hashtagsElement ? hashtagsElement.textContent : '';
            const notesElement = item.querySelector('.post-notes');
            const notes = notesElement ? notesElement.textContent : '';
            
            content += `投稿 ${index + 1}:\n`;
            content += `${postText}\n`;
            if (hashtags) {
                content += `\nハッシュタグ: ${hashtags}\n`;
            }
            if (notes) {
                content += `\n${notes}\n`;
            }
            content += '\n' + '-'.repeat(30) + '\n\n';
        });

        const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `buzz-nyan-posts-${new Date().toISOString().slice(0, 10)}.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        this.showNotification(this.translations[this.currentLanguage].success_download, 'success');
    }

    saveApiKey(apiKey) {
        if (apiKey && apiKey.length > 10) {
            localStorage.setItem('gemini-api-key', apiKey);
        }
    }

    loadSavedApiKey() {
        const savedKey = localStorage.getItem('gemini-api-key');
        if (savedKey) {
            document.getElementById('apiKey').value = savedKey;
        }
    }

    showNotification(message, type = 'info') {
        // 既存の通知を削除
        const existingNotifications = document.querySelectorAll('.notification');
        existingNotifications.forEach(notification => notification.remove());

        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <span class="notification-icon material-icons">${this.getNotificationIcon(type)}</span>
                <span class="notification-message">${message}</span>
                <button class="notification-close" onclick="this.parentElement.parentElement.remove()">
                    <span class="material-icons">close</span>
                </button>
            </div>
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
        const icons = {
            success: 'check_circle',
            error: 'error',
            warning: 'warning',
            info: 'info'
        };
        return icons[type] || icons.info;
    }
}

// スタイルを追加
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
let app;
document.addEventListener('DOMContentLoaded', () => {
    app = new BuzzNyanApp();
    app.init();
});

// ES6モジュールとしてエクスポート
export default BuzzNyanApp;