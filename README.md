# hsptv_forum_mute
hsptv!forum mute-plus  

HSPTV!掲示板（https://hsp.tv/play/pforum.php ）にミュート機能を追加します。  
特定ユーザ名と投稿内容を非表示にできます。  
ミュートワードとしても利用できます（ただしユーザ名優先）  
この機能はユーザ名などの設定をローカル保存しています。  

![Image](https://github.com/user-attachments/assets/7be80815-0e06-4467-a08d-199f7a0b5859)

# インストール

ブラウザのGreasemonkey系の拡張機能(Tampermonkey)にて利用するユーザースクリプトとなります。  
対応ブラウザと拡張機能についてはGreasy Fork（https://greasyfork.org ）などを参照してください。  

## Chromeブラウザでのインストール  

### 1. Tampermonkeyを追加

Chromeウェブストアから拡張機能のTampermonkeyを追加します。
https://chromewebstore.google.com/detail/tampermonkey/dhdgffkkebhmkfjojejmpbldmpobfkfo  
※ChromeにてTampermonkey拡張機能を利用するには、拡張機能の画面左上にあるデベロッパーモード(開発者モード)が有効であることを確認してください（Manifest V3の仕様らしいです）  

### 2. スクリプトの追加

GitHub上の hsptv_forum_mute-plus-*.user.jsのスクリプトを保存します。

Tampermonkeyアイコンのメニューにて「新規スクリプトを追加」し、hsptv_forum_mute-plusスクリプトを貼り付けてファイル＞保存を行います。  

### 3. 動作確認
HSPTV!掲示板のページ更新にて右下に(M)ボタンがあれば動作しています。  

# 使用上の注意  

- IPアドレスによるミュートは行っていませんので、ユーザ名のなりすましや重複するユーザ名の場合には全てミュート対象となります。  
- aやmesなど短いユーザ名やHSP命令、正規表現の利用により多くの条件が該当する場合があります。  
- ミュート数の上限は設けていませんので多すぎると負荷がかかることがあります。  

-----  
この機能の制作の発端は以下のスレッドとなります。  
https://hsp.tv/play/pforum.php?mode=all&num=102883  
Chrome＋Tampermonkey拡張機能＋ChatGPTにて開発・動作確認しています。
