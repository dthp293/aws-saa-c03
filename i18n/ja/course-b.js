(function(){var I=window.CLF_I18N=window.CLF_I18N||{};var L=I.ja=I.ja||{};['q','course','lessons','glossary','services','domains','ui'].forEach(function(k){L[k]=L[k]||{};});
L.course["1-1"]={title:"アーキテクトのための IAM: ユーザー、グループ、ロール、ポリシーと最小権限",goals:["IAM ユーザー、グループ、ロール、ポリシーを使って柔軟な権限モデルを設計できる","AWS がポリシーを評価する仕組み（暗黙的な拒否、明示的な拒否、アクセス許可の境界）を理解する","ルートユーザーと IAM ユーザーのベストプラクティス（MFA、長期的なアクセスキーを使わない）を適用できる","設計者の視点で責任共有モデルを振り返る"],html:`
<h3>CLF から SAA へ: 問いが「何か」から「どう設計するか」に変わる</h3>
<p>CLF-C02 では、IAM のユーザー、グループ、ロール、ポリシーが<i>何か</i>を知っていれば十分でした。SAA-C03 では、制約（「最小権限」「長期的な認証情報を使わない」「運用上のオーバーヘッドが最も少ない」）のあるシナリオが示され、<b>どの設計が要件をすべて満たすか</b>が問われます。ドメイン 1 は採点対象の問題の <b>30%</b> を占め、4 つのドメインの中で最も多く、IAM はセキュリティに関するほぼすべての問題に登場します。</p>
<div class="box idea"><b>🧠 かんたんに言うと</b>
<p>AWS アカウントをオフィスビルだと考えてください。<b>IAM ユーザー</b>は固定の社員証です。<b>グループ</b>は部署で、1 人ずつではなく部署単位で権限を与えます。<b>ロール</b>は一時的な来訪者カードで、信頼された人が借り、時間が来ると自動的に無効になります。<b>ポリシー</b>は「このカードで開けられるドア」を書いた紙です。</p>
</div>

<h3>4 つの基本要素と使いどころ</h3>
<table>
<tr><th>要素</th><th>本質</th><th>使う場面</th></tr>
<tr><td><b>IAM ユーザー</b></td><td>長期的な認証情報（パスワード、アクセスキー）を持つアイデンティティ</td><td>使用は最小限に。外部ツールがロールやフェデレーションをサポートしない場合のみ</td></tr>
<tr><td><b>IAM グループ</b></td><td>共通のポリシーをアタッチするためのユーザーの集まり。グループはプリンシパルではなく、入れ子にもできない</td><td>職務ごとの権限付与</td></tr>
<tr><td><b>IAM ロール</b></td><td>長期的な認証情報を持たないアイデンティティ。「引き受けた」者が一時的な認証情報を受け取る</td><td>EC2/Lambda/ECS からの AWS 呼び出し、クロスアカウント、フェデレーション、AWS のサービスによる代行</td></tr>
<tr><td><b>ポリシー</b></td><td>JSON ドキュメント: Effect、Action、Resource、Condition（リソースベースのポリシーでは Principal も）</td><td>常に。すべての権限はポリシーから来る</td></tr>
</table>
<p>AWS は、<b>人間</b>はフェデレーション（IAM Identity Center または ID プロバイダー）でサインインして一時的な認証情報を受け取り、AWS 上で動く<b>ワークロード</b>は IAM ロールを使うことを推奨しています。IAM ユーザーの長期的なアクセスキーは最後の手段です。</p>

<h3>ポリシーの種類</h3>
<table>
<tr><th>種類</th><th>アタッチ先</th><th>効果</th></tr>
<tr><td><b>アイデンティティベースのポリシー</b></td><td>ユーザー、グループ、ロール</td><td>アイデンティティに権限を付与する。AWS 管理ポリシー、カスタマー管理ポリシー、インラインポリシーがある</td></tr>
<tr><td><b>リソースベースのポリシー</b></td><td>リソース（S3 バケット、SQS キュー、KMS キー、Lambda 関数など）</td><td>名前を指定したプリンシパルに、他のアカウントのプリンシパルも含めて権限を付与する</td></tr>
<tr><td><b>アクセス許可の境界</b></td><td>ユーザーまたはロール</td><td>上限を設定する。権限は付与せず、制限するだけ</td></tr>
<tr><td><b>サービスコントロールポリシー (SCP)</b></td><td>組織のルート、OU、アカウント</td><td>アカウント全体の上限を設定する（レッスン 1-3）</td></tr>
<tr><td><b>セッションポリシー</b></td><td>ロールを引き受けるときに渡す</td><td>そのセッションだけの権限を狭める</td></tr>
</table>
<p><b>AWS 管理ポリシー</b>は使い始めには便利ですが、必要以上に広いことがよくあります。本当の最小権限を実現するには、ユースケースごとに<b>カスタマー管理ポリシー</b>を書きます。<b>インラインポリシー</b>は 1 つのアイデンティティに固く結び付くため、厳密な 1 対 1 の関係が必要な場合にだけ使います。</p>

<h3>AWS が Allow か Deny かを決める仕組み</h3>
<div class="flow"><span>デフォルト: 暗黙的な拒否</span><span>いずれかのポリシーに明示的な Deny があるか → Deny</span><span>SCP、アクセス許可の境界、セッションポリシーがすべて許可しているか</span><span>アイデンティティベースまたはリソースベースのポリシーに Allow があるか → Allow</span></div>
<ul>
<li><b>明示的な拒否は常に優先されます</b>。どのポリシーであれ、Deny ステートメントが 1 つあればすべての Allow を上書きします。</li>
<li><b>同じアカウント内</b>では、実際の権限はアイデンティティベースとリソースベースのポリシーの<b>和</b> (union) です。どちらかに Allow があれば十分です。</li>
<li><b>アクセス許可の境界</b>と <b>SCP</b> がある場合、実際の権限は<b>積</b> (intersection) です。境界、SCP、アイデンティティベースのポリシーのすべてが許可している必要があります。</li>
<li><b>アカウントをまたぐ場合</b>は、<b>両側</b>で許可するポリシーが必要です（レッスン 1-2）。</li>
</ul>
<div class="box trap"><b>⚠️ よくあるひっかけ</b>
<p>アクセス許可の境界と SCP は<b>決して権限を付与しません</b>。アイデンティティベースのポリシーがないロールに「S3 と EC2 を許可する」境界をアタッチしても、そのロールは何もできません。逆に、境界が S3 だけのロールに AdministratorAccess をアタッチしても、そのロールが使えるのは S3 だけです。</p>
</div>

<h3>実践での最小権限</h3>
<ul>
<li>さらに絞り込むための <b>Condition</b>: <code>aws:SourceIp</code>（企業の IP 範囲からのみ）、<code>aws:MultiFactorAuthPresent</code>（機密性の高い操作に MFA を必須にする）、<code>aws:SecureTransport</code>（HTTPS のみ）、<code>aws:RequestedRegion</code>（許可されたリージョンのみ）、<code>aws:PrincipalOrgID</code>（組織内のプリンシパルのみ）。</li>
<li><b>ABAC</b>（属性ベースのアクセス制御）: タグに基づいて権限を付与します。たとえば、<code>project</code> タグがプリンシパルのタグと一致するリソースに対してのみ操作を許可します。新しいプロジェクトを追加しても新しいポリシーは不要です。</li>
<li><b>IAM Access Analyzer</b>: アカウントや組織の外部と共有されているリソースや未使用のアクセスを見つけ、ポリシーの構文を検証し、CloudTrail に記録されたアクティビティから最小権限のポリシーを生成します。</li>
<li><b>最終アクセス情報</b>: ロールが実際に使用したサービスを確認し、余分な権限を削除できます。</li>
<li>委任のための<b>アクセス許可の境界</b>: 開発者がアプリケーション用のロールを自分で作成できるようにしつつ、境界の付与を必須にすることで、上限を超えて自分の権限を昇格できないようにします。</li>
</ul>
<div class="box example"><b>🍰 例: BanhNgon</b>
<p>BanhNgon は今や 40 人のエンジニアを抱える全国規模のケーキ注文プラットフォームです。ソリューションアーキテクトになった Minh は、プラットフォームチームがマイクロサービスごとにロールを 1 つずつ作成する状況を避けたいと考えています。そこで開発者に <code>iam:CreateRole</code> を許可し、新しいロールには<b>アクセス許可の境界の付与が必須</b>（境界は「BanhNgonAppBoundary」で、そのプロジェクトの S3、DynamoDB、SQS のみ）という条件を付けました。開発者はセルフサービスで作業でき、権限の上限は引き続き Minh が管理します。</p>
</div>

<h3>ルートユーザーと IAM ユーザーの保護</h3>
<ul>
<li><b>ルートユーザー</b>: 日常業務には使わず、ルートが必要な少数のタスクにのみ使います。MFA を有効にし（パスキーやセキュリティキーなど、フィッシング耐性のある種類が望ましい）、ルートのアクセスキーは作成しません。</li>
<li>AWS Organizations では<b>ルートアクセスを一元管理</b>できます。メンバーアカウントのルート認証情報を完全に削除し、特権タスクを管理アカウントから実行します。組織内で新しく作成したアカウントには、デフォルトでルート認証情報がありません。</li>
<li><b>IAM ユーザー</b>（どうしても必要な場合）: MFA を有効にし、パスワードポリシーを設定し、必要に応じて（たとえば従業員の退職時に）アクセスキーをローテーションし、使っていないユーザーやキーを削除します。</li>
<li>試験によく出る、ルートしかできないタスク: S3 バケットの <b>MFA Delete</b> の有効化、誤ってすべてを拒否してしまったバケットポリシーの修正、スタンドアロンアカウントの解約。</li>
</ul>

<h3>アーキテクチャレベルでの責任共有モデル</h3>
<p>AWS はクラウド<b>の</b>セキュリティ（データセンター、ハードウェア、ハイパーバイザー、マネージドサービスのインフラ）に責任を持ちます。お客様はクラウド<b>における</b>セキュリティに責任を持ちます。境界はサービスの種類によって移動します。</p>
<table>
<tr><th>サービスの種類</th><th>お客様の担当</th><th>AWS の担当</th></tr>
<tr><td>EC2 (IaaS)</td><td>OS へのパッチ適用、ファイアウォール（セキュリティグループ）、アプリケーション、データ、IAM</td><td>物理インフラ、ハイパーバイザー</td></tr>
<tr><td>RDS、Fargate 上の ECS（マネージド）</td><td>ネットワークの設定、アクセス権限、暗号化、データ</td><td>さらに、OS とエンジンへのパッチ適用、基盤インフラ</td></tr>
<tr><td>S3、DynamoDB、Lambda（サーバーレス）</td><td>ポリシー、暗号化、データの分類、コード</td><td>プラットフォーム全体</td></tr>
</table>
<p>どのサービスを使っても、<b>データとアクセス権限の設定は常にお客様の仕事</b>です。SAA の問題ではこの点がよく使われます。「運用上のオーバーヘッドを減らす」ためにマネージドサービスを選ぶということは、パッチ適用を AWS に任せるということです。</p>

<div class="box exam"><b>🎯 試験でよく問われること</b><ul>
<li>"application on EC2 needs access to S3, no credentials stored" → インスタンスプロファイルでアタッチする <b>IAM ロール</b></li>
<li>"developers create roles but must not escalate privileges" → <b>アクセス許可の境界</b></li>
<li>"identify resources shared with external accounts" → <b>IAM Access Analyzer</b></li>
<li>"require MFA for sensitive API calls" → Condition <code>aws:MultiFactorAuthPresent</code></li>
<li>"user has Allow but still denied" → <b>明示的な Deny</b>、SCP、アクセス許可の境界を探す</li>
<li>"scale permissions by project tags without new policies" → タグを使った <b>ABAC</b></li>
</ul></div>
`,summary:["人間はフェデレーションと一時的な認証情報を使い、ワークロードは IAM ロールを使います。長期的なアクセスキーを持つ IAM ユーザーは最後の手段です。","デフォルトは暗黙的な拒否です。どのポリシーにある明示的な Deny も、常にすべての Allow に優先します。","アクセス許可の境界と SCP は上限を設定するだけで権限は付与しません。実際の権限はアイデンティティベースのポリシーとの積集合です。","同じアカウント内ではアイデンティティベースかリソースベースのどちらかのポリシーが許可すれば十分ですが、アカウントをまたぐ場合は両側で許可が必要です。","ルートユーザーは MFA を有効にし、アクセスキーを作成せず、必須のタスクにのみ使います。Organizations ではルートアクセスを一元管理できます。","IAM Access Analyzer は外部との共有や未使用のアクセスを見つけ、最小権限のポリシーの生成を支援します。","データとアクセス権限の設定は、サーバーレスサービスであっても常にお客様の責任です。"],terms:[["least privilege","最小権限: 業務に必要な権限だけを付与すること"],["identity-based policy","ユーザー、グループ、ロールにアタッチするポリシー"],["resource-based policy","リソースにアタッチするポリシーで、Principal 要素を持つ"],["permissions boundary","ユーザーまたはロールの権限の上限"],["explicit deny","ポリシーに明示的に書かれた Deny で、常に Allow に優先する"],["implicit deny","Allow がない場合のデフォルトの拒否"],["ABAC","属性（タグ）に基づくアクセス制御"],["instance profile","IAM ロールを EC2 インスタンスにアタッチするための入れ物"],["IAM Access Analyzer","外部からのアクセスや未使用の権限を分析するツール"],["long-term credentials","パスワードやアクセスキーなどの長期的な認証情報"]]};
L.course["1-2"]={title:"ロール、AWS STS、クロスアカウントアクセス、フェデレーション",goals:["IAM ロールと AWS STS でクロスアカウントアクセスを設計し、代わりにリソースベースのポリシーを使うべき場面が分かる","信頼ポリシー、外部 ID、「混乱した代理」問題を理解する","適切なフェデレーション方式（IAM Identity Center、SAML 2.0、OIDC、Amazon Cognito）を選べる","ディレクトリ（Active Directory）を IAM ロールと連携させるべき場面を判断できる"],html:`
<h3>ロールの仕組み: 2 つのポリシーと 1 回の STS 呼び出し</h3>
<p>各 IAM ロールには、<b>信頼ポリシー</b>（誰がこのロールを引き受けられるか）と<b>アクセス許可ポリシー</b>（引き受けた後に何ができるか）の 2 つの部分があります。プリンシパルが <b>AWS Security Token Service (AWS STS)</b> の <code>AssumeRole</code> を呼び出すと、STS はアクセスキー、シークレットキー、セッショントークンからなる<b>一時的な認証情報</b>を返し、これは自動的に期限切れになります。</p>
<div class="flow"><span>プリンシパル（ユーザー、ロール、サービス）</span><span>sts:AssumeRole</span><span>信頼ポリシーが許可しているか</span><span>一時的な認証情報</span><span>ロールの権限で AWS を呼び出す</span></div>
<div class="box idea"><b>🧠 かんたんに言うと</b>
<p>ロールを引き受けるのは、自社の社員用ジャケットを脱いで、取引先の来訪者用ジャケットを着るようなものです。来訪者用ジャケットを着ている間は<b>そのジャケットの権限しか持たず</b>、元の権限は持ち込めません。時間が来たらジャケットを返す必要があります。</p>
</div>

<h3>セッション時間とロールの連鎖</h3>
<ul>
<li><code>AssumeRole</code> のセッションはデフォルトで <b>1 時間</b>、最短 15 分です。各ロールには <b>1～12 時間</b>の<b>最大セッション時間</b>の設定があります。</li>
<li><b>ロールの連鎖</b>（あるロールの認証情報で別のロールを引き受けること）では、セッションは<b>最大 1 時間</b>に制限されます。</li>
<li>EC2、ECS、EKS、Lambda 上のアプリケーションはロールの一時的な認証情報を受け取り、AWS が<b>自動的に更新</b>するため、アプリケーションが AssumeRole を再度呼び出す必要はありません。</li>
</ul>
<table>
<tr><th>STS の API</th><th>使用者</th></tr>
<tr><td><code>AssumeRole</code></td><td>IAM ユーザーまたはロール（同じアカウントまたはクロスアカウント）</td></tr>
<tr><td><code>AssumeRoleWithSAML</code></td><td>SAML 2.0 ID プロバイダー（AD FS など）で認証されたユーザー</td></tr>
<tr><td><code>AssumeRoleWithWebIdentity</code></td><td>OIDC トークンを持つユーザーやワークロード（外部の CI/CD パイプライン、EKS 上のポッドなど）</td></tr>
</table>

<h3>クロスアカウントアクセス: 2 つの方法</h3>
<table>
<tr><th></th><th>送信先アカウントのロールを引き受ける</th><th>リソースベースのポリシー</th></tr>
<tr><td>方法</td><td>アカウント B がアカウント A を信頼するロールを作成し、A のプリンシパルに <code>sts:AssumeRole</code> を付与する</td><td>B のリソース（S3 バケット、KMS キー、SQS キューなど）に、A のプリンシパルを指定したポリシーを設定する</td></tr>
<tr><td>アクセス中の権限</td><td>セッション中は B のロールの権限だけになる</td><td>アカウント A での権限を維持したまま、B のリソースにもアクセスできる</td></tr>
<tr><td>適している場面</td><td>あらゆるサービス、多数のアカウントの管理、サードパーティー</td><td>リソースベースのポリシーを持つサービス、1 回の操作で A から読み取って B に書き込む場合</td></tr>
</table>
<p>どちらの方法でも、クロスアカウントアクセスには常に<b>両側の許可</b>が必要です。送信先側（信頼ポリシーまたはリソースベースのポリシー）と送信元側（プリンシパルのアイデンティティベースのポリシー）です。どちらかが欠けるとリクエストは失敗します。</p>
<div class="box trap"><b>⚠️ よくあるひっかけ</b>
<p>「アカウント A の Lambda が A のバケットから B のバケットにオブジェクトをコピーする必要がある」という問題です。Lambda が B のロールを引き受けると、A のバケットを読む権限を失います。すっきりした解決策は、Lambda の実行ロールを許可する <b>B のバケットポリシー</b>と、そのロールに B のバケットへの書き込みを許可するアイデンティティベースのポリシーの組み合わせです。</p>
</div>

<h3>サードパーティーと外部 ID</h3>
<p>SaaS 企業（監視、コスト最適化など）があなたのアカウントにアクセスする必要がある場合、<b>IAM ユーザーを作成してアクセスキーを渡してはいけません</b>。相手のアカウントを信頼するロールを作成し、信頼ポリシーに <code>sts:ExternalId</code> の条件を追加します。外部 ID はサードパーティーが顧客ごとに個別に割り当てます。主な目的は<b>「混乱した代理」</b>問題、つまりプロバイダーの別の顧客がプロバイダーをだましてあなたのロールを使わせることを防ぐことです。外部 ID は秘密情報ではなく、「この顧客に代わって行動している」ことを示すしるしにすぎません。</p>

<h3>AWS のサービス用のロール</h3>
<ul>
<li><b>サービスロール</b>: サービスがあなたに代わって作業するために引き受けるロール（Lambda の実行ロール、ECS のタスクロール、EC2 のインスタンスプロファイル）。</li>
<li><b>サービスにリンクされたロール</b>: 特定のサービスに結び付いた定義済みのロールで、そのサービスが管理します。SCP はサービスにリンクされたロールには影響しません。</li>
<li><code>iam:PassRole</code>: ロールをサービスに「渡す」権限です。ユーザーが強い権限を持つロールを EC2 や Lambda にアタッチしてその権限を借りられないよう、PassRole を制限します。</li>
</ul>

<h3>従業員（ワークフォース）のフェデレーション</h3>
<p><b>フェデレーション</b>とは、アイデンティティが別のシステム（ID プロバイダー、IdP）にあり、AWS がその IdP を信頼してロールを通じて一時的な認証情報を発行することです。各人に IAM ユーザーを作成する必要はありません。</p>
<table>
<tr><th>ニーズ</th><th>選択肢</th></tr>
<tr><td>従業員が 1 回のサインインで多数の AWS アカウントとアプリケーションにアクセスする</td><td>許可セットを使う <b>AWS IAM Identity Center</b>。ID ソースは Identity Center の組み込みディレクトリ、Active Directory、または外部の IdP（Okta、Microsoft Entra ID など）</td></tr>
<tr><td>アカウントは 1 つで、既存の SAML 2.0 IdP があり、ロールを自分で管理したい</td><td>IAM SAML ID プロバイダー + <code>AssumeRoleWithSAML</code></td></tr>
<tr><td>OIDC トークンを持つ AWS 外部のワークロード</td><td>IAM OIDC ID プロバイダー + <code>AssumeRoleWithWebIdentity</code></td></tr>
<tr><td>企業の PKI の X.509 証明書を持つオンプレミスのサーバー</td><td>IAM Roles Anywhere</td></tr>
<tr><td>ウェブアプリやモバイルアプリの顧客</td><td>IAM Identity Center ではなく <b>Amazon Cognito</b>（レッスン 1-7）</td></tr>
</table>
<p>AWS は、人間のアクセスを一元管理するために IAM Identity Center を推奨しています。試験では、「シングルサインオン」「複数のアカウント」「既存の企業ディレクトリ」「運用上のオーバーヘッドが最も少ない」とあれば、ほぼ必ず Identity Center が答えです。</p>

<h3>Active Directory との連携: AWS Directory Service</h3>
<table>
<tr><th>種類</th><th>概要</th><th>選ぶ場面</th></tr>
<tr><td><b>AWS Managed Microsoft AD</b></td><td>AWS がクラウドで運用する本物の Microsoft Active Directory</td><td>AWS 上に完全な AD が必要、オンプレミスの AD との<b>信頼関係</b>が必要、Windows ワークロード（FSx for Windows File Server、RDS for SQL Server）</td></tr>
<tr><td><b>AD Connector</b></td><td>サインイン要求をオンプレミスのドメインコントローラーに転送するプロキシ</td><td>アイデンティティをすべてオンプレミスに置いたまま、AWS のサービスが既存の AD で認証できればよい場合</td></tr>
<tr><td><b>Simple AD</b></td><td>Samba 4 で動く、AD 互換の基本的なディレクトリ。小規模で低価格</td><td>シンプルなニーズ。信頼関係と MFA はサポートしない</td></tr>
</table>
<p><b>ディレクトリを IAM ロールとフェデレーションすべきなのはいつか。</b>企業に既に ID ソース（AD、IdP）があり、アカウントの重複を避けたい、従業員の退職時にすぐ権限を取り消したい（AD でロックすれば AWS の権限もなくなる）、AD グループをロールや許可セットに対応付けたい場合です。逆に、ディレクトリのない少数のユーザーなら、Identity Center でユーザーを作成すれば十分です。</p>
<div class="box example"><b>🍰 例: BanhNgon</b>
<p>BanhNgon にはオフィスの Active Directory と 12 の AWS アカウントがあります。Minh は IAM Identity Center を有効にし、AD Connector で AD と接続して、分析用アカウントでグループ「AD-DataTeam」を許可セット「DataAnalyst」に割り当てました。従業員は会社のアカウントでサインインし、アクセスポータルでアカウントとロールを選びます。誰かが退職したら、IT が AD アカウントをロックするだけで完了です。</p>
<p>外部の監査パートナーは別です。Minh は相手のアカウントを外部 ID 付きで信頼する読み取り専用ロールを作成しました。</p>
</div>

<div class="box exam"><b>🎯 試験でよく問われること</b><ul>
<li>"third-party vendor needs access to our account" → アクセスキーではなく<b>クロスアカウント IAM ロール + 外部 ID</b></li>
<li>"SSO to multiple AWS accounts using corporate credentials" → <b>IAM Identity Center</b></li>
<li>"use on-premises AD identities, no directory data in the cloud" → <b>AD Connector</b></li>
<li>"trust relationship between on-premises AD and AWS" → <b>AWS Managed Microsoft AD</b></li>
<li>"mobile app users sign in with social identity providers" → <b>Amazon Cognito</b></li>
<li>"access resource in another account while keeping own permissions" → <b>リソースベースのポリシー</b></li>
<li>"temporary credentials" → <b>AWS STS</b></li>
</ul></div>
`,summary:["ロール = 信頼ポリシー（誰が引き受けられるか）+ アクセス許可ポリシー（何ができるか）。STS が一時的な認証情報を発行します。","AssumeRole のセッションはデフォルトで 1 時間、最大セッション時間は 1～12 時間で設定でき、ロールの連鎖は最大 1 時間です。","クロスアカウントには両側の許可が必要です。ロールを引き受けると元の権限を手放し、リソースベースのポリシーなら元の権限を維持します。","サードパーティーには、「混乱した代理」問題を防ぐ外部 ID 付きのクロスアカウントロールを使い、アクセスキーは共有しません。","複数アカウントの従業員には IAM Identity Center と許可セットを使い、ID ソースは AD または外部の IdP にします。","AWS Managed Microsoft AD（本物の AD、信頼関係をサポート）・AD Connector（オンプレミスの AD へのプロキシ）・Simple AD（小規模、信頼関係なし、MFA なし）。","アプリケーションの顧客には、IAM ユーザーや Identity Center ではなく Amazon Cognito を使います。"],terms:[["trust policy","誰がロールを引き受けられるかを定めるロールのポリシー"],["assume a role","一時的な認証情報を通じてロールの権限を得ること"],["temporary security credentials","STS が発行し、自動的に期限切れになる認証情報"],["external ID","「混乱した代理」問題を防ぐための信頼ポリシー内の識別子"],["confused deputy","仲介者がだまされて自分の権限を他者のために使ってしまう問題"],["role chaining","あるロールの認証情報を使って別のロールを引き受けること"],["federation","外部の ID プロバイダーのアイデンティティを信頼すること"],["identity provider (IdP)","アイデンティティを管理・認証するシステム"],["permission set","IAM Identity Center の権限のセットで、各アカウントでロールとしてデプロイされる"],["service-linked role","AWS のサービスが管理する定義済みのロール"],["workforce identities","組織の従業員のアイデンティティ"]]};
L.course["1-3"]={title:"マルチアカウント戦略: Organizations、SCP、Control Tower、AWS RAM",goals:["ワークロードを複数の AWS アカウントに分け、OU で整理する理由を説明できる","サービスコントロールポリシー (SCP) をガードレールとして使い、SCP にできないことを理解する","AWS Control Tower によるランディングゾーンの構築とコントロールの種類が分かる","AWS RAM でアカウント間でリソースを共有し、セキュリティログを一元化できる"],html:`
<h3>なぜ複数のアカウントなのか</h3>
<p>AWS アカウントは<b>最も強力な分離の境界</b>です。権限、請求、サービスクォータを分離し、インシデント発生時の影響範囲 (blast radius) を限定します。開発と本番の両方を含む巨大な 1 つのアカウントではなく、<b>AWS Organizations</b> で一元管理する多数のアカウントが標準的なアーキテクチャです。</p>
<div class="box idea"><b>🧠 かんたんに言うと</b>
<p>各アカウントは、専用の鍵を持つ別々の部屋です。Organizations はビルの管理組合で、請求をまとめ、フロア（OU）ごとに共通のルール（SCP）を定めます。ルールは<b>禁止</b>するだけで鍵は配りません。部屋に入るには、その部屋の鍵（IAM ポリシー）が引き続き必要です。</p>
</div>

<h3>AWS Organizations の構造</h3>
<div class="flow"><span>管理アカウント</span><span>ルート</span><span>OU（Security、Infrastructure、Workloads、Sandbox など）</span><span>メンバーアカウント</span></div>
<ul>
<li><b>管理アカウント</b>: 組織を作成し、まとめた請求（一括請求）を支払います。ほぼ空のままにし、ワークロードは実行しません。</li>
<li><b>組織単位 (OU)</b>: 共通のポリシーを適用するためのアカウントのグループで、入れ子にできます。</li>
<li>モードは 2 つあり、<b>一括請求</b>のみか、<b>すべての機能</b>です。SCP はすべての機能を有効にした場合にのみ使用できます。</li>
<li><b>委任管理者</b>: メンバーアカウント（通常はセキュリティアカウント）に、GuardDuty、Security Hub、Firewall Manager などのサービスを組織全体について管理させます。</li>
</ul>

<h3>サービスコントロールポリシー (SCP)</h3>
<p>SCP は、メンバーアカウントの IAM ユーザーとロールの<b>最大の権限</b>を設定します。覚えておくべき点は次のとおりです。</p>
<ul>
<li>SCP は<b>権限を付与しません</b>。アカウント内の IAM ポリシーが引き続き必要です。</li>
<li>SCP は<b>メンバーアカウントのすべてのユーザーとロール（そのアカウントのルートユーザーを含む）</b>に適用されます。</li>
<li>SCP は<b>管理アカウントには影響せず</b>、<b>サービスにリンクされたロール</b>にも影響しません。</li>
<li>アカウントが持てるのは、<b>上位のすべてのレベル</b>（ルート、親 OU、アカウント自体）で許可された権限だけです。どのレベルであれ Deny があればブロックされます。</li>
<li>デフォルトでは、すべてのレベルに <b>FullAWSAccess</b> ポリシーがアタッチされています。一般的な使い方は、これを残したまま<b>拒否リスト</b>形式の SCP を追加することです。</li>
<li>SCP は、組織外からあなたのリソースにアクセスするプリンシパルには適用されません。<b>リソース</b>側の上限を設定するために、Organizations には<b>リソースコントロールポリシー (RCP)</b> もあります。</li>
</ul>
<table>
<tr><th>問題の要件</th><th>SCP の例</th></tr>
<tr><td>特定のリージョンだけを使用できる（データ所在地）</td><td><code>aws:RequestedRegion</code> がリストにない場合、グローバルサービスを除くすべてのアクションを拒否する</td></tr>
<tr><td>誰も CloudTrail、GuardDuty、AWS Config を無効にできない</td><td><code>cloudtrail:StopLogging</code>、<code>cloudtrail:DeleteTrail</code> などを拒否する</td></tr>
<tr><td>アカウントが組織から離脱できない</td><td><code>organizations:LeaveOrganization</code> を拒否する</td></tr>
<tr><td>暗号化されていないリソースや高価なインスタンスタイプの作成を禁止する</td><td>対応する Condition を付けて拒否する</td></tr>
</table>
<div class="box trap"><b>⚠️ よくあるひっかけ</b>
<p>「AdministratorAccess を持つメンバーアカウントの管理者がリージョン X で EC2 を作成できない」→ SCP が原因です。「s3:* を許可する SCP を OU にアタッチしたのに、ユーザーが S3 を読めない」→ SCP は権限を付与せず、ユーザーに IAM ポリシーがないためです。「SCP をルートにアタッチしたのに、管理アカウントのユーザーは操作できる」→ SCP は管理アカウントには適用されません。</p>
</div>

<h3>AWS Control Tower: すぐに使えるランディングゾーン</h3>
<p>数十のアカウントのために Organizations、ログアカウント、SSO、ガードレールを手作業で構築するのは大変な手間です。<b>AWS Control Tower</b> は Organizations、IAM Identity Center、Service Catalog などを組み合わせて、ベストプラクティスに沿ったマルチアカウント環境である<b>ランディングゾーン</b>を作成します。</p>
<table>
<tr><th>機能</th><th>意味</th></tr>
<tr><td><b>ランディングゾーン</b></td><td>共有のログアーカイブアカウントと監査アカウントを備えた、構築済みのマルチアカウント環境</td></tr>
<tr><td><b>コントロール（ガードレール）</b></td><td><b>予防</b>: 事前にブロックする。SCP（と RCP）で実装。<b>検出</b>: 違反を検出する。AWS Config ルールで実装。<b>プロアクティブ</b>: 作成前にリソースをチェックする。CloudFormation フックで実装</td></tr>
<tr><td><b>Account Factory</b></td><td>標準の設定で新しいアカウントを作成し、コントロールを自動的に適用するテンプレート</td></tr>
<tr><td><b>ダッシュボード</b></td><td>アカウント、コントロール、準拠していないリソースの全体像</td></tr>
</table>
<p>問題に "set up and govern a secure multi-account environment"、"least operational overhead"、"new accounts must be provisioned with guardrails automatically" とあれば Control Tower を選びます。既存の組織でいくつかの SCP が必要なだけなら、Organizations を直接使います。</p>

<h3>リソースの共有: AWS RAM</h3>
<p><b>AWS Resource Access Manager (AWS RAM)</b> は、各アカウントにコピーを作成せずに、リソースを他のアカウント、OU 全体、または組織全体と共有します。よく共有されるリソースは、<b>VPC のサブネット</b>（VPC 共有）、<b>トランジットゲートウェイ</b>、Route 53 Resolver ルール、License Manager の設定、Aurora DB クラスター、プレフィックスリストです。</p>
<ul>
<li>組織内での共有（この機能を有効にした後）には<b>招待は不要</b>です。組織外のアカウントと共有する場合は、受信側が招待を承諾する必要があります。</li>
<li>AWS RAM に追加料金はかかりません。</li>
<li>VPC 共有: ネットワークアカウントが VPC とサブネットを所有し、アプリケーションアカウントは共有サブネット内に EC2 や RDS を作成します。ネットワークは一元化され、リソースはアカウントごとに分かれたままです。</li>
</ul>

<h3>ログとアイデンティティの一元化</h3>
<ul>
<li>CloudTrail の<b>組織の証跡</b>: 管理アカウントとすべてのメンバーアカウントのイベントを 1 つの証跡で記録し、ログアカウントの S3 バケットに配信します。メンバーアカウントはこの証跡を変更できません。</li>
<li><b>AWS Config アグリゲーター</b>: 複数のアカウントとリージョンから設定とコンプライアンスのデータを集約します。</li>
<li><b>IAM Identity Center</b>: すべてのアカウントへの従業員のアクセスを 1 か所で付与します（レッスン 1-2）。</li>
<li>リソースベースのポリシーの <code>aws:PrincipalOrgID</code> 条件: アカウント ID を 1 つずつ列挙しなくても、自分の組織に属するプリンシパルだけがアクセスできるようになります。</li>
</ul>

<h3>セキュリティの観点から見たグローバルインフラストラクチャ</h3>
<ul>
<li>各<b>リージョン</b>には、物理的に分離された<b>アベイラビリティーゾーン</b>が少なくとも 3 つあります。あるリージョンのデータは、自分でコピーしない限りそのリージョンにとどまります。</li>
<li><b>データ所在地</b>（データを特定の国や地域内に置く必要がある）: 適切なリージョンを選び、SCP で他のリージョンをブロックします。</li>
<li>IAM、Organizations、CloudFront、Route 53 は<b>グローバル</b>なサービスです。他のほとんどのサービスは<b>リージョン</b>単位のため、ポリシー、KMS キー、セキュリティグループ、ACM 証明書はすべてリージョンごとに紐付きます。</li>
</ul>
<div class="box example"><b>🍰 例: BanhNgon</b>
<p>Minh は Control Tower でランディングゾーンを構築しました。Security OU（Log Archive アカウント、Audit アカウント）、Workloads OU（Prod、Staging）、Sandbox OU です。ルートの SCP はシンガポール以外のすべてのリージョンをブロックし、CloudTrail の無効化を禁止します。Sandbox OU には大きなインスタンスタイプを禁止する SCP が追加されています。新しいチームがアカウントを必要とするときは Account Factory で依頼し、数分後にはガードレール、ログ記録、SSO を備えたアカウントが用意されます。</p>
</div>

<div class="box exam"><b>🎯 試験でよく問われること</b><ul>
<li>"restrict all accounts to specific Regions / prevent disabling CloudTrail" → <b>SCP</b></li>
<li>"centrally limit permissions, even for account administrators" → <b>SCP</b>（IAM ポリシーでは不十分）</li>
<li>"set up multi-account environment with guardrails quickly" → <b>AWS Control Tower</b></li>
<li>"share subnets / transit gateway across accounts" → <b>AWS RAM</b></li>
<li>"single audit trail for all accounts" → CloudTrail の<b>組織の証跡</b></li>
<li>"allow access only from accounts in our organization" → Condition <code>aws:PrincipalOrgID</code></li>
<li>"consolidated billing, volume discounts" → <b>AWS Organizations</b></li>
</ul></div>
`,summary:["アカウントは最も強力な分離の境界です。ワークロードをアカウントごとに分け、AWS Organizations で管理します。","SCP はメンバーアカウント（そのルートユーザーを含む）の権限の上限を設定し、権限は付与せず、管理アカウントやサービスにリンクされたロールには適用されません。","SCP は組織ですべての機能を有効にした場合にのみ使え、一般的な使い方は FullAWSAccess と併用する拒否リストです。","Control Tower はランディングゾーンを構築します。コントロールは予防（SCP）、検出（AWS Config ルール）、プロアクティブ（CloudFormation フック）で、Account Factory が標準のアカウントを作成します。","AWS RAM はサブネットやトランジットゲートウェイなどをアカウント、OU、組織全体と共有し、組織内では招待は不要です。","組織の証跡と AWS Config アグリゲーターでログを一元化し、aws:PrincipalOrgID でアクセスを組織内に制限します。","データ所在地の要件では、リージョンを選び、aws:RequestedRegion を使った SCP で他のリージョンをブロックします。"],terms:[["management account","組織を作成・管理し、一括請求を支払うアカウント"],["organizational unit (OU)","共通のポリシーを適用するための組織内のアカウントのグループ"],["service control policy (SCP)","メンバーアカウントの最大の権限を設定するポリシー"],["guardrail","ガードレール: 複数のアカウントに適用するガバナンスのルール"],["landing zone","ベストプラクティスに沿って構築済みのマルチアカウント環境"],["preventive control","違反するアクションを事前にブロックするコントロール"],["detective control","準拠していないリソースを検出するコントロール"],["delegated administrator","組織全体についてサービスの管理を任されたメンバーアカウント"],["blast radius","インシデント発生時の影響範囲"],["data residency","データを特定の地理的範囲内に置くという要件"],["resource share","AWS RAM でのリソース共有のまとまり"]]};
L.course["1-4"]={title:"VPC のネットワークセキュリティ: サブネット、ルートテーブル、セキュリティグループ、ネットワーク ACL、NAT",goals:["パブリックサブネットとプライベートサブネットを使った多層 VPC を設計できる","セキュリティグループ（ステートフル）とネットワーク ACL（ステートレス）を区別し、要件に応じて使い分けられる","プライベートサブネットからインターネットへの適切な経路（NAT ゲートウェイ、Egress-Only インターネットゲートウェイ、VPC エンドポイント）を選べる","SSH を開かずに EC2 を安全に管理する（Session Manager）、VPC フローログでトラフィックを監視する"],html:`
<h3>ネットワークのセグメンテーション: パブリックサブネットとプライベートサブネット</h3>
<p>サブネットのルートテーブルに、<b>インターネットゲートウェイ (IGW)</b> を指す <code>0.0.0.0/0</code> のルートがあれば、そのサブネットは<b>パブリック</b>です。そのルートがなければ<b>プライベート</b>です。違いは名前やセキュリティグループではなく、<b>ルートテーブル</b>にあります。</p>
<div class="flow"><span>インターネット</span><span>パブリックサブネット: ALB、NAT ゲートウェイ</span><span>プライベートサブネット: アプリケーション（EC2、ECS）</span><span>プライベートサブネット: データベース（RDS）</span></div>
<p>標準的な 3 層アーキテクチャでは、ロードバランサーだけをパブリックサブネットに置き、アプリケーションとデータベースは少なくとも 2 つのアベイラビリティーゾーンにまたがるプライベートサブネットに置きます。プライベートサブネットのリソースにはパブリック IP がないため、インターネットから接続を開始することはできません。</p>
<div class="box idea"><b>🧠 かんたんに言うと</b>
<p>VPC は塀で囲まれた工場の敷地です。パブリックサブネットは大通りへの門（インターネットゲートウェイ）がある受付エリア、プライベートサブネットは大通りへの門がない内部の作業場です。<b>セキュリティグループ</b>は各部屋のドアに立つ警備員で、入った人の顔を覚えていて出るときは通します。<b>ネットワーク ACL</b> は各棟の入口にある遮断機で、番号付きのリストで入る人も出る人もチェックし、誰のことも覚えていません。</p>
</div>

<h3>セキュリティグループとネットワーク ACL</h3>
<table>
<tr><th></th><th>セキュリティグループ</th><th>ネットワーク ACL (NACL)</th></tr>
<tr><td>適用レベル</td><td>リソース（EC2、RDS、ALB など）のネットワークインターフェイス</td><td>サブネット</td></tr>
<tr><td>状態</td><td><b>ステートフル</b>: 戻りトラフィックは自動的に許可される</td><td><b>ステートレス</b>: 行きと戻りの両方にルールが必要</td></tr>
<tr><td>ルールの種類</td><td>許可ルールのみ</td><td>各ルールは<b>許可または拒否</b></td></tr>
<tr><td>評価</td><td>すべてのルールを評価する</td><td><b>ルール番号の小さい順</b>に評価し、一致した時点で止まる</td></tr>
<tr><td>デフォルト</td><td>新しいグループ: インバウンドルールなし、アウトバウンドはすべて許可</td><td>デフォルトの NACL はすべて許可。カスタム NACL はルールを追加するまですべて拒否</td></tr>
<tr><td>ルールのソース</td><td>CIDR、プレフィックスリスト、または<b>別のセキュリティグループ</b></td><td>CIDR のみ</td></tr>
</table>
<ul>
<li><b>セキュリティグループの参照</b>: データベースの SG のインバウンドルールで、ソースをアプリケーション層の SG、ポートを 3306 にします。アプリケーションのインスタンスが自由に増減しても、IP を変更する必要はありません。</li>
<li><b>特定の IP や IP 範囲をブロックする</b>: セキュリティグループには拒否ルールを書けないため、<b>NACL</b>（または HTTP 層では AWS WAF）を使います。</li>
<li>NACL では<b>エフェメラルポート</b>に注意します。応答は一時的なポート範囲を通って出ていくため、アウトバウンド方向で許可する必要があります。</li>
</ul>
<div class="box trap"><b>⚠️ よくあるひっかけ</b>
<p>「セキュリティグループと NACL の両方でポート 443 のインバウンドを開いたのに、クライアントがタイムアウトする」→ NACL はステートレスで、エフェメラルポートのアウトバウンドルールが不足しています。「攻撃している IP を直ちにブロックする必要がある」→ 許可ルールより小さい番号で NACL に拒否ルールを追加します。セキュリティグループの変更ではこれはできません。</p>
</div>

<h3>プライベートサブネットからインターネットへの経路</h3>
<table>
<tr><th>要件</th><th>ソリューション</th></tr>
<tr><td>プライベートインスタンスがパッチのダウンロードや外部 API の呼び出し（IPv4）を行う必要があるが、インターネットからの接続は許可しない</td><td><b>NAT ゲートウェイ</b>: Elastic IP を持たせてパブリックサブネットに配置し、プライベートサブネットの <code>0.0.0.0/0</code> ルートをそこに向ける</td></tr>
<tr><td>同じ要件で IPv6 の場合</td><td><b>Egress-Only インターネットゲートウェイ</b></td></tr>
<tr><td>AWS のサービス（S3、DynamoDB、SQS、ECR など）にだけ到達できればよい</td><td><b>VPC エンドポイント</b>（レッスン 1-5）: インターネットを経由せず、NAT も不要</td></tr>
<tr><td>自分で運用し、小規模な環境で節約したい</td><td>NAT インスタンス: パッチ適用や冗長化は自分で行う。「マネージド」や「高可用性」が求められる問題ではまず答えにならない</td></tr>
</table>
<p>ゾーン NAT ゲートウェイは<b>特定のアベイラビリティーゾーン</b>に作成され、その AZ 内で冗長化されています。AZ の障害に耐えるには、<b>AZ ごとに NAT ゲートウェイを 1 つ</b>作成し、各 AZ のプライベートサブネットが同じ AZ の NAT ゲートウェイを使うようにします。現在 AWS には、複数の AZ にまたがって自動的に高可用性を備える<b>リージョン NAT ゲートウェイ</b>という選択肢もあります。NAT ゲートウェイはインスタンスから外部への接続を可能にしますが、外部のサービスから<b>接続を開始することはできません</b>。</p>

<h3>SSH ポートを開かずに EC2 を管理する</h3>
<ul>
<li><b>踏み台ホスト</b>（ジャンプボックス）: パブリックサブネットの EC2 で、SG は企業の IP からのポート 22 だけを許可し、プライベートインスタンスの SG は踏み台ホストの SG だけを許可します。パッチ適用とキーの管理は自分で行う必要があります。</li>
<li>AWS Systems Manager の <b>Session Manager</b>: SSM Agent と IAM を通じてシェルにアクセスするため、<b>インバウンドポートを開く必要も、踏み台ホストも、SSH キーの管理も不要</b>です。セッションは CloudTrail、S3、CloudWatch Logs に記録できます。問題に "no open inbound ports"、"audit all sessions"、"least operational overhead" とあれば、これが答えです。</li>
<li><b>EC2 Instance Connect Endpoint</b>: パブリック IP なしでプライベートインスタンスに SSH または RDP で接続できます。</li>
</ul>

<h3>トラフィックを可視化する: VPC フローログなど</h3>
<ul>
<li><b>VPC フローログ</b>は、ネットワークインターフェイスとの間で行き来する IP トラフィックの情報（送信元、送信先、ポート、ACCEPT か REJECT か）を記録し、パケットの内容は記録しません。VPC、サブネット、ネットワークインターフェイスのレベルで有効にし、CloudWatch Logs、Amazon S3、Amazon Data Firehose に送信します。</li>
<li>詳細な分析のために<b>パケットの内容</b>を見るには、<b>トラフィックミラーリング</b>を使います。</li>
<li>設定上「A から B に到達できるか」を確認するには、<b>Reachability Analyzer</b> を使います。</li>
<li>フローログにインバウンドの REJECT があるのにセキュリティグループは許可している → NACL を疑います。</li>
</ul>

<h3>VPC 間の接続</h3>
<ul>
<li><b>VPC ピアリング</b>: 2 つの VPC をプライベートに接続します（異なるアカウント、異なるリージョンでも可能）。CIDR が重複してはいけません。ピアリングは<b>推移的なルーティングをサポートしません</b>。A と B、B と C がピアリングされていても、A から C には到達できません。</li>
<li><b>AWS Transit Gateway</b>: 多数の VPC とオンプレミスネットワークを接続する中央のハブです。トランジットゲートウェイのルートテーブルで環境を分離します（本番から開発は見えない）。</li>
<li><b>AWS PrivateLink</b>: 2 つのネットワークを接続せず、特定の 1 つのサービスだけを他の VPC に公開します（レッスン 1-5）。</li>
</ul>
<div class="box example"><b>🍰 例: BanhNgon</b>
<p>BanhNgon の本番 VPC には、3 つの AZ にまたがる 3 組のサブネットがあります。パブリックサブネットの ALB が顧客からの HTTPS を受け付けます。プライベートサブネットの ECS タスクは、ALB の SG からのトラフィックだけを受け付けます。データベースサブネットの Aurora は、ECS の SG からのポート 3306 だけを受け付けます。エンジニアがマシンにアクセスするときは Session Manager を使い、ポート 22 はどこにも開いていません。海外の IP 範囲がポートスキャンを繰り返したとき、Minh はパブリックサブネットの NACL に拒否ルールを追加しました。</p>
</div>

<div class="box exam"><b>🎯 試験でよく問われること</b><ul>
<li>"block a specific IP address / CIDR" → <b>ネットワーク ACL</b> の拒否ルール（HTTP なら AWS WAF の IP セット）</li>
<li>"allow only the application tier to reach the database" → DB の SG で<b>アプリケーション層の SG</b> を参照する</li>
<li>"private instances need outbound internet for patches, highly available" → <b>AZ ごとの NAT ゲートウェイ</b></li>
<li>"IPv6 outbound only" → <b>Egress-Only インターネットゲートウェイ</b></li>
<li>"administer instances without SSH keys or open ports" → <b>Systems Manager Session Manager</b></li>
<li>"capture IP traffic metadata for analysis" → <b>VPC フローログ</b></li>
<li>"database must not be reachable from the internet" → パブリック IP のない<b>プライベートサブネット</b></li>
</ul></div>
`,summary:["サブネットがパブリックかプライベートかはルートテーブルで決まります。インターネットゲートウェイへのルートがあればパブリックです。","セキュリティグループはステートフルで、許可ルールのみを持ち、他のセキュリティグループを参照できます。","ネットワーク ACL はステートレスで、許可と拒否のルールを持ち、ルール番号の小さい順に評価されます。特定の IP のブロックに使います。","NAT ゲートウェイはプライベートサブネットからインターネットへの出口（IPv4）です。高可用性が必要なら AZ ごとに NAT ゲートウェイを置くか、リージョン NAT ゲートウェイを使います。","AWS のサービスにだけ到達できればよい場合は、NAT の代わりに VPC エンドポイントを使います。","Session Manager は、インバウンドポート、踏み台ホスト、SSH キーが不要で、セッションのログも記録できます。","VPC フローログは IP トラフィックのメタデータを CloudWatch Logs、S3、Data Firehose に記録します。VPC ピアリングは推移的ではありません。"],terms:[["public subnet","インターネットゲートウェイへのルートを持つサブネット"],["private subnet","インターネットへの直接のルートを持たないサブネット"],["stateful","接続を記憶する。戻りトラフィックは自動的に許可される"],["stateless","接続を記憶しない。両方向にルールが必要"],["network segmentation","ネットワークを分離された層に分割すること"],["NAT gateway","プライベートサブネットからインターネットに出るためのマネージド NAT ゲートウェイ"],["egress-only internet gateway","IPv6 の外向きのみを許可し、内向きは許可しないゲートウェイ"],["bastion host","プライベートなマシンに SSH するための、パブリックサブネットの中継マシン"],["ephemeral ports","クライアントが応答を受け取るために使う一時的なポート範囲"],["transitive peering","中間の VPC を経由すること（ピアリングではサポートされない）"],["VPC Flow Logs","ネットワークインターフェイスの IP トラフィックのメタデータのログ"]]};
L.course["1-5"]={title:"サービスエンドポイント、AWS PrivateLink、外部との安全な接続（VPN、Direct Connect）",goals:["ゲートウェイエンドポイントとインターフェイスエンドポイントを区別し、エンドポイントポリシーとそれに合わせたバケットポリシーを書ける","AWS PrivateLink を使い、ネットワークを接続せずにサービスを他の VPC に公開できる","セキュリティ要件に応じて Site-to-Site VPN、Client VPN、Direct Connect から選べる","Direct Connect 上のトラフィックを暗号化する方法が分かる"],html:`
<h3>AWS のサービスエンドポイントとは</h3>
<p>AWS の各サービスには<b>エンドポイント</b>、つまり SDK や CLI が呼び出すアドレス（例: <code>s3.ap-southeast-1.amazonaws.com</code>）があります。デフォルトでは<b>パブリック</b>なエンドポイントであり、プライベートサブネットの EC2 が S3 を呼び出すには NAT ゲートウェイを通ってインターネットに出る必要があります。<b>VPC エンドポイント</b>は VPC からサービスへのプライベートな経路を作り、トラフィックは AWS ネットワーク内にとどまります。</p>
<div class="box idea"><b>🧠 かんたんに言うと</b>
<p>VPC エンドポイントがない場合、作業場の従業員が同じ会社の S3 倉庫に行くには、大通りに出て遠回りしなければなりません。VPC エンドポイントがあれば、作業場から倉庫へ直接通じる社内用のドアが開きます。</p>
</div>

<h3>ゲートウェイエンドポイントとインターフェイスエンドポイント</h3>
<table>
<tr><th></th><th>ゲートウェイエンドポイント</th><th>インターフェイスエンドポイント (AWS PrivateLink)</th></tr>
<tr><td>サービス</td><td><b>Amazon S3</b> と <b>DynamoDB</b> のみ</td><td>ほとんどの AWS サービス（SQS、SNS、KMS、Secrets Manager、ECR、Systems Manager、S3 も）、パートナーのサービス、自社のサービス</td></tr>
<tr><td>仕組み</td><td>ルートテーブルにルートを追加する（送信先はサービスのプレフィックスリスト）。PrivateLink は使わない</td><td>サブネット内のプライベート IP を持つネットワークインターフェイスで、セキュリティグループをアタッチする</td></tr>
<tr><td>コスト</td><td><b>追加料金なし</b></td><td>時間とデータ量で課金</td></tr>
<tr><td>オンプレミス（VPN、Direct Connect 経由）や他の VPC からのアクセス</td><td>不可</td><td>可</td></tr>
</table>
<p>選び方: VPC 内から S3 または DynamoDB に、コストを抑えてアクセスするなら<b>ゲートウェイエンドポイント</b>。その他のサービス、またはオンプレミスからプライベート接続経由で S3 を呼び出すなら<b>インターフェイスエンドポイント</b>です。</p>

<h3>エンドポイント周りの権限を絞り込む</h3>
<ul>
<li><b>エンドポイントポリシー</b>: エンドポイントにアタッチするポリシーで、通過できるものを制限します（たとえば自社のバケットだけを許可し、見知らぬバケットへのデータの持ち出しをブロックする）。</li>
<li><b><code>aws:SourceVpce</code> を使ったバケットポリシー</b>: 指定した VPC エンドポイントを経由しないすべてのリクエストを拒否します。これが「VPC からのみアクセスできるバケット」の作り方です。</li>
<li>インターフェイスエンドポイントのセキュリティグループ: 必要なサブネットからのポート 443 だけを許可します。</li>
</ul>
<div class="box trap"><b>⚠️ よくあるひっかけ</b>
<p>ゲートウェイエンドポイント経由のリクエストはプライベート IP を持つため、<code>aws:SourceIp</code>（パブリック IP）でフィルタリングするバケットポリシーは一致しなくなります。<code>aws:SourceVpce</code> または <code>aws:SourceVpc</code> を使いましょう。また、VPC エンドポイントは IAM の代わりにはなりません。プリンシパルには引き続き権限が必要です。</p>
</div>

<h3>AWS PrivateLink: ネットワーク全体ではなく 1 つのサービスを公開する</h3>
<p>プロバイダーはサービスを <b>Network Load Balancer</b> の背後に置き、<b>エンドポイントサービス</b>を作成します。利用者は自分の VPC にインターフェイスエンドポイントを作成します。トラフィックは利用者からサービスへの一方向で流れ、AWS ネットワーク内にとどまり、パブリックインターネットを経由せず、<b>両側の CIDR が重複していても問題ありません</b>。</p>
<table>
<tr><th>要件</th><th>選択</th></tr>
<tr><td>2 つの VPC が双方向で完全に通信する必要がある</td><td>VPC ピアリング</td></tr>
<tr><td>多数の VPC とオンプレミスを、一元化されたルーティングで接続する</td><td>Transit Gateway</td></tr>
<tr><td>顧客や他の VPC に<b>1 つのアプリケーション</b>だけを呼び出させ、ネットワークの他の部分は公開しない</td><td><b>AWS PrivateLink</b></td></tr>
</table>

<h3>オンプレミスからの接続: VPN</h3>
<ul>
<li><b>AWS Site-to-Site VPN</b>: <b>カスタマーゲートウェイ</b>（自社側のデバイス）と AWS 側の<b>仮想プライベートゲートウェイ</b>またはトランジットゲートウェイの間の、インターネット経由の IPsec トンネルです。各接続には冗長化のために<b>2 つのトンネル</b>があります。すぐに構築でき、標準で暗号化されますが、品質はインターネットに左右されます。</li>
<li><b>AWS Client VPN</b>: <b>個々のユーザー</b>（リモートで働く従業員のノート PC）向けのマネージド VPN サービスで、OpenVPN ベースのクライアントを使い、Active Directory、SAML、証明書で認証します。</li>
</ul>

<h3>オンプレミスからの接続: AWS Direct Connect</h3>
<p><b>Direct Connect</b> は、データセンターから AWS への専用の物理回線です。帯域幅が安定しており、インターネットを経由しません。ただし、試験のために 2 つの点を覚えておきましょう。</p>
<ul>
<li>Direct Connect は<b>デフォルトではトラフィックを暗号化しません</b>。専用回線だからといって暗号化されているわけではありません。</li>
<li>新しい接続の構築には（通信事業者とのやり取りが必要なため）時間がかかります。問題に「すぐに必要」とあれば、VPN が答えです。</li>
</ul>
<table>
<tr><th>要件</th><th>ソリューション</th></tr>
<tr><td>専用回線上での暗号化と安定した帯域幅</td><td><b>Direct Connect 上で実行する Site-to-Site VPN</b> (IPsec)</td></tr>
<tr><td>高速な専用接続でのレイヤー 2 の暗号化</td><td><b>MACsec</b>（一部のロケーションの 10 Gbps、100 Gbps、400 Gbps の専用接続）</td></tr>
<tr><td>Direct Connect の低コストなバックアップ</td><td>インターネット経由の Site-to-Site VPN をバックアップ経路にする</td></tr>
<tr><td>数日以内に必要な、暗号化されたプライベート接続</td><td>Site-to-Site VPN</td></tr>
</table>

<h3>トラフィックの一元的な制御: AWS Network Firewall</h3>
<p>セキュリティグループと NACL は、IP、ポート、プロトコルでしかフィルタリングできません。<b>AWS Network Firewall</b> は、VPC 向けの侵入検知・防止 (IDS/IPS) を備えたマネージドなステートフルファイアウォールです。Suricata 互換のルールと<b>ドメイン名によるフィルタリング</b>（たとえば許可リストのドメインへの送信だけを許可する）をサポートします。通常は、すべての送受信トラフィックが通過するよう、トランジットゲートウェイの背後の<b>検査用 VPC</b> に配置します。</p>
<div class="box example"><b>🍰 例: BanhNgon</b>
<p>プライベートサブネットにある BanhNgon の ECS タスクは、S3 からケーキの写真を読み込み、Secrets Manager からシークレットを取得します。Minh は S3 用のゲートウェイエンドポイント（無料）と、Secrets Manager、ECR、CloudWatch Logs 用のインターフェイスエンドポイントを作成しました。バケットポリシーは、そのエンドポイントを経由しないすべてのリクエストを拒否します。Binh Duong の倉庫は Direct Connect で AWS に接続しており、注文データは転送中に暗号化する必要があるため、その上で Site-to-Site VPN を実行しています。インターネット経由の VPN がバックアップ経路です。</p>
</div>

<div class="box exam"><b>🎯 試験でよく問われること</b><ul>
<li>"access S3 / DynamoDB privately from a VPC, most cost-effective" → <b>ゲートウェイエンドポイント</b></li>
<li>"private access to SQS, KMS, Secrets Manager… without internet" → <b>インターフェイスエンドポイント</b></li>
<li>"bucket accessible only from a specific VPC" → <code>aws:SourceVpce</code> を使ったバケットポリシー</li>
<li>"expose a service to other VPCs / customers, overlapping CIDRs" → <b>AWS PrivateLink</b> + NLB</li>
<li>"encrypt traffic over Direct Connect" → <b>Direct Connect 上の VPN</b> または <b>MACsec</b></li>
<li>"remote employees connect securely to VPC" → <b>AWS Client VPN</b></li>
<li>"filter outbound traffic by domain name / IPS" → <b>AWS Network Firewall</b></li>
</ul></div>
`,summary:["VPC エンドポイントを使うと、VPC からインターネットに出ず、NAT ゲートウェイも使わずに AWS のサービスを呼び出せます。","ゲートウェイエンドポイントは S3 と DynamoDB のみで、ルートテーブルを使い、追加料金はかかりません。","インターフェイスエンドポイント (PrivateLink) はプライベート IP を持つネットワークインターフェイスで、セキュリティグループをアタッチでき、オンプレミスからも使えます。","aws:SourceVpce でバケットを VPC に限定し、エンドポイントポリシーでエンドポイント経由の送信先を制限します。","PrivateLink は NLB の背後のサービスを、ネットワークを接続せずに他の VPC に公開し、CIDR が重複していても使えます。","Site-to-Site VPN はインターネット経由の IPsec で、接続ごとに 2 つのトンネルがあります。Client VPN はリモートユーザー向けです。","Direct Connect はデフォルトでは暗号化されないため、Direct Connect 上の VPN か MACsec を追加します。"],terms:[["service endpoint","AWS のサービスの API を呼び出すためのアドレス"],["gateway endpoint","ルートテーブルを使う、S3 と DynamoDB 用の VPC エンドポイント"],["interface endpoint","プライベート IP を持つネットワークインターフェイスである VPC エンドポイント (PrivateLink)"],["endpoint policy","VPC エンドポイントにアタッチし、それを経由するアクセスを制限するポリシー"],["endpoint service","NLB の背後に置き、PrivateLink で公開する自社のサービス"],["customer gateway","オンプレミス側の VPN デバイスまたはその設定"],["virtual private gateway","VPC にアタッチする AWS 側の VPN の終端"],["encryption in transit","転送中のデータの暗号化"],["MACsec","専用の Direct Connect 接続で使われるレイヤー 2 の暗号化規格"],["inspection VPC","トラフィックを検査するファイアウォールを置く中央の VPC"]]};
L.course["1-6"]={title:"外部からの攻撃を防ぐ: AWS Shield、AWS WAF、CloudFront、Firewall Manager",goals:["外部の脅威ベクトル（DDoS、SQL インジェクション、XSS、ボット）と、それぞれが狙うネットワークのレイヤーを見分けられる","Shield Standard、Shield Advanced、AWS WAF、Network Firewall から正しく選べる","CloudFront でオリジンを保護できる（OAC、署名付き URL と署名付き Cookie、地理的制限）","AWS Firewall Manager で多数のアカウントのルールを一元管理できる"],html:`
<h3>脅威ベクトルと攻撃されるレイヤー</h3>
<table>
<tr><th>攻撃</th><th>レイヤー</th><th>AWS での主な防御</th></tr>
<tr><td>大量のトラフィックによる DDoS（SYN フラッド、UDP リフレクション）</td><td>レイヤー 3 と 4</td><td><b>AWS Shield</b>、CloudFront、Route 53、Global Accelerator、Elastic Load Balancing</td></tr>
<tr><td>HTTP フラッド、データをスクレイピングするボット</td><td>レイヤー 7</td><td><b>AWS WAF</b> のレートベースのルール、Bot Control、Shield Advanced</td></tr>
<tr><td>SQL インジェクション、クロスサイトスクリプティング (XSS)</td><td>レイヤー 7</td><td><b>AWS WAF</b> のマネージドルール</td></tr>
<tr><td>許可されていない国からのアクセス</td><td>レイヤー 7</td><td>CloudFront の地理的制限または WAF の geo match</td></tr>
<tr><td>マルウェアによる C&amp;C サーバーへの通信、不明なドメインへの送信トラフィック</td><td>レイヤー 3〜7</td><td><b>AWS Network Firewall</b>、GuardDuty による検出</td></tr>
</table>
<div class="box idea"><b>🧠 かんたんに言うと</b>
<p>Shield は洪水を防ぐ堤防で、押し寄せる大量の水を食い止めます。WAF は改札係で、HTTP リクエストを 1 つずつ読み、悪い内容のものを断ります。一方は<b>量</b>を、もう一方は<b>内容</b>を担当します。</p>
</div>

<h3>AWS Shield</h3>
<table>
<tr><th></th><th>Shield Standard</th><th>Shield Advanced</th></tr>
<tr><td>コスト</td><td>すべての AWS のお客様に自動で適用され、<b>追加料金なし</b></td><td>有料のサブスクリプション</td></tr>
<tr><td>保護</td><td>ネットワーク層とトランスポート層の一般的な DDoS 攻撃</td><td>登録したリソースに対する高度な検出と緩和: CloudFront ディストリビューション、Route 53 ホストゾーン、Global Accelerator、Application Load Balancer、Classic Load Balancer、Elastic IP（EC2、Network Load Balancer）</td></tr>
<tr><td>追加</td><td></td><td>AWS の DDoS 専門チームによるサポート、攻撃でリソースが拡張されたときのコスト保護、詳細なレポート</td></tr>
</table>
<p>試験では "sophisticated / large-scale DDoS"、"access to DDoS experts"、"protection against scaling charges during an attack" → Shield Advanced です。Shield Advanced はすべてを自動で保護するわけではなく、リソースを 1 つずつ保護対象に追加する必要があります。</p>

<h3>AWS WAF</h3>
<p><b>AWS WAF</b> はウェブアプリケーションファイアウォールで、ルールで構成された<b>ウェブ ACL</b> によって HTTP(S) リクエストをフィルタリングします。WAF を関連付けられるのは <b>CloudFront ディストリビューション、Application Load Balancer、Amazon API Gateway REST API、AWS AppSync GraphQL API、Amazon Cognito ユーザープール</b>、App Runner、Verified Access、Amplify です。WAF は <b>Network Load Balancer や EC2 に直接関連付けることはできません</b>。</p>
<ul>
<li><b>マネージドルールグループ</b>: AWS やパートナーが用意したルールセット（SQL インジェクション、XSS、評判の悪い IP、一般的な脆弱性）。運用の手間が最も少ない方法です。</li>
<li><b>レートベースのルール</b>: リクエストを数え、送信が速すぎる送信元を制限します。HTTP フラッドやログインのブルートフォース攻撃への対策に使います。</li>
<li><b>IP セット、geo match</b>: IP や国で許可またはブロックします。</li>
<li>アクション: Allow、Block、Count（実際にブロックする前にルールを試す）、CAPTCHA、Challenge。</li>
</ul>
<div class="box trap"><b>⚠️ よくあるひっかけ</b>
<p><b>Network Load Balancer</b> の背後のアプリケーションに WAF が必要？直接は関連付けられません。対策は、前段に CloudFront または ALB を置き、そこに WAF を関連付けることです。また、WAF はレイヤー 3、4 の DDoS を防げず、Shield は SQL インジェクションをフィルタリングできません。</p>
</div>

<h3>前段の盾としての Amazon CloudFront</h3>
<ul>
<li>CloudFront はエッジでトラフィックを受け、オリジンから離れた場所で攻撃を吸収します。Shield Standard が組み込まれており、WAF を関連付けることもできます。</li>
<li><b>オリジンアクセスコントロール (OAC)</b>: S3 バケットはプライベートのままにし、バケットポリシーで CloudFront ディストリビューションだけに読み取りを許可します。ユーザーは S3 に直接アクセスできません。OAC は AWS が推奨する方法で、従来のオリジンアクセスアイデンティティ (OAI) に代わるものです。OAC は SSE-KMS で暗号化されたオブジェクトにも対応しています。</li>
<li>オリジンが ALB の場合: ALB のセキュリティグループを <b>CloudFront のマネージドプレフィックスリスト</b>に限定し、秘密のカスタムヘッダーを確認して、誰も CloudFront を迂回できないようにします。</li>
<li><b>署名付き URL</b>: <b>個々のファイル</b>（たとえばインストーラー）へのアクセスを制限します。<b>署名付き Cookie</b>: URL を変えずに<b>多数のファイル</b>（たとえば HLS 動画全体）へのアクセスを許可します。</li>
<li><b>地理的制限</b>（geo blocking）: 特定の国のユーザーをブロックし、ディストリビューション全体に適用します。</li>
<li><b>フィールドレベル暗号化</b>: 一部の機密フィールド（カード番号）をエッジで個別に暗号化し、秘密鍵を持つサービスだけが復号できるようにします。</li>
<li>ビューワープロトコルポリシーを "Redirect HTTP to HTTPS" にして、転送中の暗号化を強制します。</li>
</ul>

<h3>AWS Firewall Manager</h3>
<p>アカウントが数十あると、WAF を 1 つずつ設定するのは現実的ではありません。<b>AWS Firewall Manager</b> は、<b>AWS WAF、Shield Advanced、セキュリティグループ、Network Firewall、Route 53 Resolver DNS Firewall</b> のポリシーを組織全体で一元管理し、<b>新しいリソースにも自動で適用</b>します。条件は、アカウントが <b>AWS Organizations</b> に属し、Firewall Manager の管理者アカウントがあり、<b>AWS Config</b> が有効になっていることです。</p>

<h3>まとめ: DDoS に強い標準的なアーキテクチャ</h3>
<div class="flow"><span>Route 53</span><span>CloudFront + WAF + Shield</span><span>ALB（パブリックサブネット）</span><span>プライベートサブネットの Auto Scaling</span><span>プライベートなデータベース</span></div>
<ul>
<li>攻撃対象領域を減らす: インターネットに公開するのは CloudFront と ALB だけ。</li>
<li>スケールして吸収する: Auto Scaling とエッジサービス。</li>
<li>エッジでフィルタリングする: CloudFront 上の WAF が、悪いリクエストをオリジンに届く前にブロック。</li>
</ul>
<div class="box example"><b>🍰 例: BanhNgon</b>
<p>中秋節の時期、BanhNgon のケーキ注文サイトがボットネットに狙われ、毎分数万件のログインリクエストが送られてきました。Minh は CloudFront にウェブ ACL を関連付けました。SQL インジェクション対策のマネージドルール、/login パス用のレートベースのルール、ベトナムだけを許可する geo match です。ケーキの写真は OAC の背後にあるプライベートな S3 にあります。繁忙期の売上が非常に大きいため、会社は CloudFront と ALB に Shield Advanced を契約し、Firewall Manager を使って各アカウントの新しい ALB すべてに標準のウェブ ACL が自動で付くようにしました。</p>
</div>

<div class="box exam"><b>🎯 試験でよく問われること</b><ul>
<li>"SQL injection / cross-site scripting" → <b>AWS WAF</b></li>
<li>"block IPs that send too many requests" → WAF の<b>レートベースのルール</b></li>
<li>"DDoS protection with 24/7 expert support and cost protection" → <b>Shield Advanced</b></li>
<li>"users must not bypass CloudFront to reach S3" → <b>OAC</b> + バケットポリシー</li>
<li>"paid content, many files, URLs unchanged" → <b>署名付き Cookie</b>、"one file" → <b>署名付き URL</b></li>
<li>"block access from specific countries" → CloudFront の<b>地理的制限</b>または WAF の geo match</li>
<li>"apply WAF rules across all accounts automatically" → <b>AWS Firewall Manager</b></li>
</ul></div>
`,summary:["レイヤー 3、4 の DDoS → Shield、HTTP の内容を使った攻撃（SQL インジェクション、XSS、HTTP フラッド）→ AWS WAF。","Shield Standard は自動で追加料金なし。Shield Advanced は有料で、登録したリソースを高度に保護します。","WAF は CloudFront、ALB、API Gateway REST API、AppSync、Cognito ユーザープールに関連付けます。NLB には直接関連付けられません。","レートベースのルールは送信が速すぎる送信元を制限し、マネージドルールグループは運用の手間を減らします。","CloudFront + OAC で S3 をプライベートに保ちます。個々のファイルには署名付き URL、多数のファイルには署名付き Cookie。","Firewall Manager は WAF、Shield Advanced、セキュリティグループ、Network Firewall のポリシーを組織全体に適用します。Organizations と AWS Config が必要です。"],terms:[["DDoS","分散型サービス拒否攻撃"],["SQL injection","入力データを通じて悪意のある SQL 文を挿入する攻撃"],["cross-site scripting (XSS)","ウェブページに悪意のあるスクリプトを挿入する攻撃"],["web ACL","リソースに関連付ける AWS WAF のルールの集まり"],["rate-based rule","リクエストのレートに基づいて制限するルール"],["managed rule group","AWS やパートナーが維持する、あらかじめ用意された WAF のルールセット"],["origin access control (OAC)","CloudFront だけが S3 オリジンを読み取れるようにする仕組み"],["signed URL","1 つのファイルへのアクセスを期間限定で許可する署名付き URL"],["geo restriction","国単位でアクセスをブロックすること"],["attack surface","攻撃対象領域: 攻撃者にさらされている部分"]]};
L.course["1-7"]={title:"アプリケーションのセキュリティ: Amazon Cognito、Secrets Manager、Parameter Store、API の認証",goals:["Cognito ユーザープールと ID プールを区別し、ウェブやモバイルのアーキテクチャに組み込める","認証情報と設定の保存先として AWS Secrets Manager と Parameter Store から選べる","ハードコードされた認証情報をなくせる（コンピューティング用の IAM ロール、IAM データベース認証）","Amazon API Gateway と Application Load Balancer のアクセス制御の仕組みを選べる"],html:`
<h3>2 つの異なる ID の課題</h3>
<p>レッスン 1-2 では AWS にアクセスする<b>従業員</b>を扱いました。このレッスンでは、アプリケーションの<b>エンドユーザー</b>（ケーキを注文するお客様）と、データベースのパスワードや API キーを必要とする<b>アプリケーション自体</b>を扱います。全体を通した原則は 2 つです。お客様のために IAM ユーザーを作らないこと、そしてシークレットをコードに置かないことです。</p>

<h3>Amazon Cognito: ユーザープールと ID プール</h3>
<table>
<tr><th></th><th>ユーザープール</th><th>ID プール</th></tr>
<tr><td>概要</td><td>ユーザーディレクトリ: サインアップ、サインイン、MFA、パスワードのリセット</td><td>信頼できるトークンを<b>一時的な AWS 認証情報</b>と交換する</td></tr>
<tr><td>返すもの</td><td>JWT トークン（ID トークン、アクセストークン）</td><td>IAM ロールに紐づく、権限を限定した一時的な認証情報</td></tr>
<tr><td>答える問い</td><td>「あなたは誰？」（認証）</td><td>「どの AWS サービスを呼び出せる？」（AWS への認可）</td></tr>
<tr><td>ID ソース</td><td>直接のサインイン、ソーシャル（Google、Apple…）、企業の SAML や OIDC の IdP</td><td>ユーザープール、ソーシャル、SAML、OIDC。サインインしていないゲストにも対応</td></tr>
</table>
<div class="flow"><span>ユーザーがサインイン</span><span>ユーザープールが JWT を返す</span><span>API Gateway / ALB が JWT を検証</span></div>
<div class="flow"><span>アプリが JWT を持つ</span><span>ID プールが一時的な認証情報と交換</span><span>アプリが S3 / DynamoDB を直接呼び出す</span></div>
<div class="box idea"><b>🧠 かんたんに言うと</b>
<p>ユーザープールは会員証を発行する窓口です。ID プールは、会員証を一時利用のロッカーの鍵（AWS 認証情報）と交換する窓口です。API を呼び出すお客様が誰かを知るだけなら、ユーザープールで十分です。スマートフォンのアプリから S3 に直接アップロードさせたいなら、ID プールを追加します。</p>
</div>

<h3>API とロードバランサーのアクセス制御</h3>
<table>
<tr><th>API Gateway の仕組み</th><th>使う場面</th></tr>
<tr><td><b>Cognito ユーザープールオーソライザー</b></td><td>ユーザーが Cognito でサインインする。コードが最も少ない</td></tr>
<tr><td><b>Lambda オーソライザー</b></td><td>独自の認証ロジック、サードパーティのトークン、任意のヘッダーの確認</td></tr>
<tr><td><b>IAM 認可</b> (SigV4)</td><td>呼び出し元が AWS 認証情報を持つワークロードやユーザー。社内サービス間のクロスアカウント呼び出し</td></tr>
<tr><td><b>リソースポリシー</b></td><td>アカウント、IP 範囲、VPC エンドポイントで制限する（プライベート API）</td></tr>
<tr><td><b>使用量プラン + API キー</b></td><td>お客様ごとの計測とスロットリング。<b>認証の仕組みではない</b></td></tr>
</table>
<p><b>Application Load Balancer</b> も、HTTPS リスナーでユーザーを自ら認証できます。Cognito ユーザープールか、OIDC に準拠した任意の IdP を使います。背後のアプリケーションはサインインのコードを書く必要がありません。</p>

<h3>アプリケーションのシークレット: Secrets Manager と Parameter Store</h3>
<table>
<tr><th></th><th>AWS Secrets Manager</th><th>Parameter Store (AWS Systems Manager)</th></tr>
<tr><td>設計の目的</td><td>シークレット: データベースのパスワード、API キー、OAuth トークン</td><td>パラメータ形式の設定データを階層的に整理する。KMS で暗号化される SecureString 型がある</td></tr>
<tr><td><b>自動ローテーション</b></td><td><b>あり</b>: スケジュールに従い、マネージドローテーションまたは Lambda 関数で行う</td><td>組み込みではない</td></tr>
<tr><td>他のリージョンへのレプリケーション</td><td>あり（マルチリージョンシークレット）</td><td>組み込みではない</td></tr>
<tr><td>クロスアカウントの共有</td><td>シークレットのリソースベースのポリシーで行う</td><td>より制限がある</td></tr>
<tr><td>コスト</td><td>シークレットの数と API 呼び出しで課金</td><td>標準パラメータは追加料金なし</td></tr>
</table>
<p>ルール: <b>自動ローテーション</b>が必要（特に RDS、Aurora、Redshift、DocumentDB の認証情報）→ Secrets Manager。設定といくつかの暗号化された値を最低コストで保存するだけ → Parameter Store。どちらも AWS KMS で暗号化し、IAM でアクセスを制御します。</p>
<div class="box trap"><b>⚠️ よくあるひっかけ</b>
<p>データベースのパスワードを Lambda の環境変数、EC2 のユーザーデータ、AMI、S3 上のファイルに保存しても、"securely store and rotate" の要件は満たせません。KMS で暗号化した環境変数でも自動ローテーションはされません。</p>
</div>

<h3>シークレットよりも良いのは、シークレットを不要にすること</h3>
<ul>
<li><b>コンピューティング用の IAM ロール</b>: インスタンスプロファイル (EC2)、タスクロール (ECS)、実行ロール (Lambda)、サービスアカウントの IAM ロールまたは Pod Identity (EKS)。認証情報は一時的で AWS が自動でローテーションし、コードにアクセスキーは一切含まれません。</li>
<li>RDS と Aurora（MariaDB、MySQL、PostgreSQL）の <b>IAM データベース認証</b>: アプリケーションはパスワードの代わりに、ロールを使って<b>有効期間 15 分の認証トークン</b>を取得します。データベースにユーザーの認証情報を保存する必要がありません。</li>
<li><b>RDS Proxy</b>: 接続をプールし（Lambda で便利）、Secrets Manager から認証情報を取得し、IAM 認証を強制することもできます。</li>
<li><b>IMDSv2</b>: EC2 インスタンスメタデータサービスのバージョン 2 は、（トークンを使う）セッション指向のリクエストを使い、攻撃者が SSRF の脆弱性を悪用してロールの認証情報を取得するリスクを減らします。IMDSv2 を必須にしましょう。</li>
</ul>

<h3>アプリケーションの安全な設定</h3>
<ul>
<li>設定をコードから分離する: Parameter Store または AWS AppConfig。値を書く代わりに、ECS のタスク定義や CloudFormation テンプレートからシークレットを参照します。</li>
<li>シークレットを読める人を IAM ポリシーとシークレットのリソースポリシーで制限します。個別の制御やクロスアカウントの共有が必要なら、カスタマーマネージドキーで暗号化します。</li>
<li>プライベートサブネットからはインターフェイスエンドポイント経由で Secrets Manager を呼び出し、インターネットに出ないようにします。</li>
<li>シークレットの読み取りはすべて CloudTrail に記録され、監査に使えます。</li>
</ul>
<div class="box example"><b>🍰 例: BanhNgon</b>
<p>BanhNgon のモバイルアプリでは、お客様が Cognito ユーザープールを通じて電話番号または Google でサインインします。API Gateway は Cognito オーソライザーで JWT を検証します。お客様が希望する誕生日ケーキの写真をアップロードするときは、アプリが JWT を ID プールの一時的な認証情報と交換します。そのロールは、S3 上のお客様専用のプレフィックスへの書き込みだけを許可します。</p>
<p>バックエンドでは、Aurora のパスワードは Secrets Manager にあり、自動でローテーションされます。ECS タスクはタスクロールでシークレットを読み取ります。パスワードを含む .env ファイルはもうありません。</p>
</div>

<div class="box exam"><b>🎯 試験でよく問われること</b><ul>
<li>"sign-up and sign-in for web/mobile users, social login" → <b>Cognito ユーザープール</b></li>
<li>"mobile users need temporary AWS credentials to access S3/DynamoDB directly" → <b>Cognito ID プール</b></li>
<li>"store database credentials and rotate automatically" → <b>AWS Secrets Manager</b></li>
<li>"store configuration values, lowest cost, no rotation" → <b>Parameter Store</b></li>
<li>"no passwords for RDS MySQL/PostgreSQL connections" → <b>IAM データベース認証</b></li>
<li>"custom token validation for API" → <b>Lambda オーソライザー</b></li>
<li>"authenticate users at the load balancer with corporate OIDC IdP" → <b>ALB の認証</b></li>
</ul></div>
`,summary:["ユーザープールはユーザーを認証して JWT を返し、ID プールはトークンを一時的な AWS 認証情報と交換します。","API Gateway: Cognito オーソライザー（コードが少ない）、Lambda オーソライザー（独自ロジック）、IAM（AWS 認証情報を持つ呼び出し元）、リソースポリシー（送信元の制限）。","ALB は HTTPS リスナーで、Cognito または OIDC の IdP を通じてユーザーを認証できます。","Secrets Manager には自動ローテーションとマルチリージョンのレプリケーションがあります。Parameter Store は設定用で、標準パラメータは追加料金なしです。","EC2、ECS、Lambda、EKS には IAM ロールを優先して使い、コードにアクセスキーを置きません。","IAM データベース認証は、RDS の MariaDB、MySQL、PostgreSQL で有効期間 15 分のトークンを使います。","インスタンスロールの認証情報を守るため、IMDSv2 を必須にします。"],terms:[["user pool","サインアップとサインインを担う Cognito のユーザーディレクトリ"],["identity pool","一時的な AWS 認証情報を発行する Cognito のコンポーネント"],["authentication","認証: あなたが誰かを確認すること"],["authorization","認可: あなたが何をしてよいかを決めること"],["JSON Web Token (JWT)","ユーザー情報を含む署名付きトークン"],["Lambda authorizer","API の呼び出しを許可するかどうかを判断する Lambda 関数"],["secret rotation","シークレットのローテーション: スケジュールに従って新しい値に置き換えること"],["hard-coded credentials","ソースコードに直接書き込まれた認証情報"],["SecureString","KMS で暗号化される Parameter Store のパラメータ型"],["task role","ECS タスク内のコンテナに権限を与える IAM ロール"]]};
L.course["1-8"]={title:"検出、監査、コンプライアンスのサービス: GuardDuty、Macie、Inspector、CloudTrail、Config",goals:["セキュリティサービスをユースケース（脅威の検出、機密データ、脆弱性、調査）に正しく対応付けられる","CloudTrail（誰が何をしたか）と AWS Config（設定がどう変わったか）を区別できる","Security Hub、EventBridge、Systems Manager で検出結果を集約し、自動で修復できる","AWS Artifact、Config コンフォーマンスパック、Audit Manager を使ってコンプライアンス要件を満たせる"],html:`
<h3>早見表: どの問いに、どのサービスか</h3>
<table>
<tr><th>答えるべき問い</th><th>サービス</th></tr>
<tr><td>不審な動きはあるか、侵害されたリソースはあるか？</td><td><b>Amazon GuardDuty</b></td></tr>
<tr><td>どの S3 バケットに機密データ（PII、カード番号）があるか？</td><td><b>Amazon Macie</b></td></tr>
<tr><td>どの EC2、コンテナイメージ、Lambda にソフトウェアの脆弱性 (CVE) があるか？</td><td><b>Amazon Inspector</b></td></tr>
<tr><td>検出結果の根本原因は何か、何に関連しているか？</td><td><b>Amazon Detective</b></td></tr>
<tr><td>全体的なセキュリティ体制は？すべての検出結果を 1 か所で見たい</td><td><b>AWS Security Hub</b></td></tr>
<tr><td>誰が、いつ、どこから、どの API を呼び出したか？</td><td><b>AWS CloudTrail</b></td></tr>
<tr><td>リソースの設定はどう変わったか、ルールに準拠しているか？</td><td><b>AWS Config</b></td></tr>
<tr><td>AWS の SOC レポートや ISO、PCI の認証が必要？</td><td><b>AWS Artifact</b></td></tr>
</table>
<div class="box idea"><b>🧠 かんたんに言うと</b>
<p>GuardDuty は不審者を見つけると警報を鳴らす AI カメラです。Macie は倉庫を見回り、置き忘れられた機密書類を探す人です。Inspector はどのドアの鍵が古くなっているかを調べる鍵屋です。Detective は事件を再構成する探偵です。Security Hub はすべての警報を集める管制室です。CloudTrail は誰が出入りしたかを記録する入退室記録です。Config は各部屋の配置を時系列で撮った写真です。</p>
</div>

<h3>Amazon GuardDuty</h3>
<p><b>脅威検出</b>サービスで、基本的なデータソースである <b>CloudTrail の管理イベント、VPC フローログ、DNS ログ</b>を継続的に分析します。1 回の操作で有効にでき、エージェントのインストールも、フローログを自分で有効にすることも不要です。オプションの保護プランで S3、EKS、RDS、Lambda、マルウェアスキャンに対象を広げられます。</p>
<ul>
<li>典型的な検出結果: 暗号通貨をマイニングしている EC2、C&amp;C サーバーと通信しているインスタンス、普段と異なる場所から使われたロールの認証情報、悪意のある IP からの API 呼び出し。</li>
<li>多数のアカウント: 委任された管理者を通じて組織全体で有効にします。</li>
<li>自動対応: 検出結果 → <b>Amazon EventBridge</b> → Lambda がインスタンスを隔離、または SNS が当番チームに通知。</li>
</ul>

<h3>Amazon Macie</h3>
<p>データセキュリティサービスで、<b>機械学習とパターンマッチング</b>を使って <b>Amazon S3 内の機密データ</b>（個人情報、金融データ、認証情報）を検出し、暗号化、パブリックアクセス、外部との共有についてバケットを評価します。Macie は<b>データ分類</b>のためのサービスです。Macie が扱うのは S3 だけで、RDS や DynamoDB 内の機密データは Macie の担当ではありません。</p>

<h3>Amazon Inspector</h3>
<p><b>脆弱性管理</b>サービスです。<b>EC2 インスタンス、Amazon ECR のコンテナイメージ、Lambda 関数</b>を自動で検出して継続的にスキャンし、ソフトウェアの脆弱性や意図しないネットワークへの露出を見つけます。EC2 の場合、エージェントベースのスキャンには Systems Manager で管理されたインスタンス (SSM Agent) が必要です。EBS スナップショットを使うエージェントレスのスキャンモードもあります。</p>
<div class="box trap"><b>⚠️ よくあるひっかけ</b>
<p><b>Inspector</b> は<i>悪用される可能性のある</i>脆弱性（CVE、露出したポート）を見つけます。<b>GuardDuty</b> は<i>攻撃を受けている</i>兆候を見つけます。<b>Macie</b> は<i>機密データ</i>を見つけます。試験では 3 つすべてが選択肢に並ぶことがよくあります。"vulnerabilities"、"threats / malicious activity"、"sensitive data / PII" というキーワードをよく読みましょう。</p>
</div>

<h3>Amazon Detective と AWS Security Hub</h3>
<ul>
<li><b>Amazon Detective</b>: ログから関係のグラフを構築し、検出結果や不審なアクティビティを分析・調査して、根本原因をすばやく特定するのに役立ちます。GuardDuty が警報を出した<b>後</b>に使います。</li>
<li><b>AWS Security Hub</b>（AWS のドキュメントでは現在、セキュリティ体制の管理部分を <b>AWS Security Hub CSPM</b> と呼んでいます）: GuardDuty、Inspector、Macie、IAM Access Analyzer、Firewall Manager、パートナーからの検出結果を 1 か所に 1 つの形式で集めます。また、AWS Foundational Security Best Practices、CIS、PCI DSS などの標準に照らした自動チェックを実行します。</li>
</ul>

<h3>AWS CloudTrail: 誰が何をしたか</h3>
<ul>
<li><b>イベント履歴</b>: 最初から利用でき、リージョンごとに直近 <b>90 日間</b>の<b>管理イベント</b>を保持します。表示とダウンロードはできますが、変更はできません。</li>
<li>より長く保持したり他の種類のイベントも記録したりするには、ログを S3（およびアラート用に CloudWatch Logs）に配信する<b>証跡</b>を作成するか、SQL でクエリできる CloudTrail Lake を使います。</li>
<li><b>管理イベント</b>: 管理操作（リソースの作成、削除、変更）。<b>データイベント</b>: データに対する操作（S3 の GetObject、PutObject、Lambda の Invoke）。量が多いため明示的に有効にする必要があります。<b>Insights イベント</b>: 異常な量の API 呼び出しを検出します。</li>
<li><b>ログファイルの整合性の検証</b>: CloudTrail がログを配信した後に、ログが変更されたか、削除されたか、変更されていないかを判断します。Object Lock を使うバケットと専用のログアカウントを組み合わせ、痕跡の削除を防ぎます。</li>
<li><b>組織の証跡</b>: 管理アカウントとすべてのメンバーアカウントのための 1 つの証跡です。</li>
</ul>

<h3>AWS Config: 設定がどう変わったか</h3>
<ul>
<li>リソースの設定、リソース間の関係、そして<b>変更履歴</b>を記録します。</li>
<li><b>Config ルール</b>（マネージド、または Lambda によるカスタム）がリソースの準拠状況を評価します。たとえば「EBS ボリュームは暗号化必須」「セキュリティグループはポート 22 を 0.0.0.0/0 に開放しない」「バケットはパブリックにしない」などです。</li>
<li><b>修復</b>: Systems Manager Automation ドキュメントを自動で実行し、非準拠のリソースを修正します。</li>
<li><b>コンフォーマンスパック</b>: コンプライアンスのフレームワークに合わせてルールと修復をパッケージ化したもので、組織全体にデプロイします。<b>アグリゲーター</b>は多数のアカウントとリージョンの結果を集約します。</li>
</ul>
<table>
<tr><th>状況</th><th>CloudTrail</th><th>Config</th></tr>
<tr><td>「午前 2 時にセキュリティグループを削除したのは誰？」</td><td>✔</td><td></td></tr>
<tr><td>「このセキュリティグループは先週どうなっていた？」</td><td></td><td>✔</td></tr>
<tr><td>「暗号化されていないボリュームがあれば警告し、自動で修正する」</td><td></td><td>✔（ルール + 修復）</td></tr>
</table>

<h3>コンプライアンス: AWS の技術をコンプライアンス要件に対応付ける</h3>
<ul>
<li><b>AWS Artifact</b>: AWS のセキュリティとコンプライアンスのドキュメント（SOC レポート、ISO や PCI の認証）をオンデマンドでダウンロードし、BAA などの契約を管理します。これは「クラウドの」セキュリティの証拠です。</li>
<li>「クラウドにおける」部分はお客様が証明します。Config ルールとコンフォーマンスパック、Security Hub の標準、継続的に証拠を収集する AWS Audit Manager を使います。</li>
<li><b>Systems Manager Patch Manager</b>: スケジュールに従って OS にパッチを適用し、フリート全体のパッチ準拠状況をレポートします。</li>
<li><b>AWS Trusted Advisor</b>: よくある設定ミス（広く開放されたセキュリティグループ、ルートユーザーの MFA）をすばやくチェックします。</li>
</ul>
<div class="box example"><b>🍰 例: BanhNgon</b>
<p>BanhNgon はカード決済を処理するため、PCI DSS に準拠する必要があります。Minh は監査人のために Artifact から AWS の PCI レポートをダウンロードしました。各アカウントでは GuardDuty、Inspector、Macie を組織全体で有効にし、検出結果を Audit アカウントの Security Hub に集めています。バケットがパブリックにされたことを検出する Config ルールは、Automation ドキュメントを起動してすぐに閉じます。組織の証跡は、すべての API 呼び出しを Log Archive アカウントにある Object Lock 付きのバケットに記録します。</p>
</div>

<div class="box exam"><b>🎯 試験でよく問われること</b><ul>
<li>"detect compromised instances / unusual API activity / crypto mining" → <b>GuardDuty</b></li>
<li>"discover PII in S3 buckets" → <b>Macie</b></li>
<li>"scan EC2 and container images for software vulnerabilities" → <b>Inspector</b></li>
<li>"investigate root cause of a security finding" → <b>Detective</b></li>
<li>"single view of security findings across accounts" → <b>Security Hub</b></li>
<li>"who made this API call" → <b>CloudTrail</b>、"track configuration changes / evaluate compliance" → <b>AWS Config</b></li>
<li>"download AWS compliance reports (SOC, ISO)" → <b>AWS Artifact</b></li>
<li>"automatically remediate noncompliant resources" → <b>Config ルール + Systems Manager Automation</b></li>
</ul></div>
`,summary:["GuardDuty は CloudTrail の管理イベント、VPC フローログ、DNS ログから脅威を検出します。エージェントは不要です。","Macie は S3 内の機密データを見つけ、Inspector は EC2、ECR イメージ、Lambda の脆弱性をスキャンします。","Detective は根本原因を調査し、Security Hub は検出結果を集約してセキュリティ標準に照らしてスコアを付けます。","CloudTrail は誰がどの API を呼び出したかに答えます。イベント履歴は管理イベントを 90 日間保持し、それより長く保持するには S3 への証跡を作成します。","AWS Config は設定の履歴を記録し、ルールで評価し、Systems Manager Automation で自動修復します。","AWS Artifact は AWS のコンプライアンスレポートを提供します。お客様の担当部分は Config、Security Hub、Audit Manager で証明します。","自動対応: 検出結果 → EventBridge → Lambda または SNS。"],terms:[["threat detection","進行中の脅威の検出"],["finding","検出結果: セキュリティサービスが生成するアラート"],["sensitive data discovery","機密データの検出"],["PII","個人を特定できる情報"],["vulnerability","悪用される可能性のあるソフトウェアの脆弱性"],["management events","リソースに対する管理操作のイベント"],["data events","データに対する操作のイベント（たとえば S3 オブジェクトの読み書き）"],["log file integrity validation","CloudTrail のログが変更されていないかの検証"],["conformance pack","コンプライアンスのフレームワークに合わせてパッケージ化した Config ルールのセット"],["remediation","非準拠のリソースの修復"],["security posture","全体的なセキュリティ体制"]]};
L.course["1-9"]={title:"暗号化とキー管理: AWS KMS、CloudHSM、ACM",goals:["適切な種類の KMS キーを選び、エンベロープ暗号化を理解する","キーのアクセスポリシー（キーポリシー、IAM ポリシー、グラント、クロスアカウント）を書ける","S3、EBS、RDS、DynamoDB、EFS の保管時の暗号化方式を選び、暗号化されていないリソースに対処できる","ACM と TLS で転送中のデータを暗号化し、キーのローテーションと証明書の更新を理解する"],html:`
<h3>データの 2 つの状態</h3>
<ul>
<li><b>保管時の暗号化</b>: 保存されているデータ（ディスク上、バケット内、バックアップ内）の暗号化。主なツールは <b>AWS KMS</b> です。</li>
<li><b>転送中の暗号化</b>: ネットワークを流れるデータの暗号化。主なツールは <b>AWS Certificate Manager (ACM)</b> の証明書を使った <b>TLS</b>、または VPN や MACsec です。</li>
</ul>
<div class="box idea"><b>🧠 かんたんに言うと</b>
<p>KMS はマスターキーを保管する金庫のようなもので、マスターキーは決して金庫から出ません。荷物に鍵をかけたいときは、金庫にサブキー（データキー）を作ってもらい、サブキーで荷物に鍵をかけ、マスターキーで施錠したサブキーを荷物のすぐ横に保管します。これが<b>エンベロープ暗号化</b>です。</p>
</div>

<h3>AWS KMS: キーの種類</h3>
<table>
<tr><th>種類</th><th>作成・管理するのは誰か</th><th>キーポリシー、監査</th><th>ローテーション</th></tr>
<tr><td><b>AWS 所有のキー</b></td><td>AWS。多数のアカウントで共有</td><td>見ることも管理することもできない</td><td>AWS が決める</td></tr>
<tr><td><b>AWS マネージドキー</b>（<code>aws/s3</code>、<code>aws/ebs</code>…）</td><td>AWS が 1 つのサービス用にお客様のアカウント内に作成</td><td>ポリシーは表示できるが変更できない。CloudTrail に記録される</td><td><b>毎年</b>自動。無効にできない</td></tr>
<tr><td><b>カスタマーマネージドキー</b></td><td>お客様</td><td>完全な制御: キーポリシー、グラント、有効化と無効化、削除。CloudTrail に記録される</td><td>自動ローテーションは<b>オプション</b>（デフォルトの周期は 365 日）。オンデマンドのローテーションも可能</td></tr>
</table>
<ul>
<li>KMS キーは <b>FIPS 140-3 セキュリティレベル 3</b> の検証を受けた HSM で保護され、暗号化されていない状態で KMS の外に出ることはありません。</li>
<li>ローテーションしても KMS キーは<b>同じリソース</b>のまま（ID と ARN は変わらない）で、KMS は古いバージョンのキーマテリアルをすべて保持するため、古いデータも復号でき、アプリケーションの変更は不要です。</li>
<li>自動ローテーションがサポートされるのは、<b>KMS が生成したキーマテリアルを持つ対称暗号化キー</b>だけです。非対称キー、HMAC キー、カスタムキーストアのキーは手動でローテーションする必要があります（新しいキーを作成してエイリアスを移す）。</li>
<li>キーの削除: <b>7〜30 日</b>（デフォルト 30 日）の待機期間を設定する必要があり、その間は削除を取り消せます。削除すると、そのキーで暗号化されたデータはすべて永久に失われます。一時的に使用を止めたいなら、キーを<b>無効化</b>します。</li>
<li><b>マルチリージョンキー</b>: 複数のリージョンで同じキー ID とキーマテリアルを持つキーで、あるリージョンで暗号化し、別のリージョンで再暗号化せずに復号できます。DR やグローバルなアプリケーションに使います。通常の KMS キーは 1 つのリージョンにしか属しません。</li>
</ul>
<p>問題文に次のような表現があればカスタマーマネージドキーが必要です: "control / audit key usage"、"rotate on our own schedule"、"share encrypted data with another account"、"disable the key immediately"、"separate key administrators from key users"。</p>

<h3>キーのアクセスポリシー</h3>
<ul>
<li>すべての KMS キーには<b>キーポリシーが必須</b>です。キーポリシー、IAM ポリシー、グラントで明示的に許可されていない限り、アカウントのルートユーザーやキーの作成者を含め、どのプリンシパルもキーに対する権限を持ちません。</li>
<li>IAM ポリシーは<b>キーポリシーが許可している場合にのみ有効</b>です（デフォルトのキーポリシーがアカウントに権限を委任しているので、IAM ポリシーが機能します）。</li>
<li><b>クロスアカウント</b>: <b>キーのキーポリシー</b>と<b>外部アカウントの IAM ポリシー</b>の両方で権限が必要です。</li>
<li><b>グラント</b>: プリンシパルや AWS サービスにキーを使う権限を与えます。通常は一時的なものです（作成し、使い、廃止する）。EBS などの統合サービスはグラントを使います。</li>
<li>職務の分離: <b>キー管理者</b>（キーを管理するが、暗号化には使えない）と<b>キーユーザー</b>（Encrypt、Decrypt、GenerateDataKey）。</li>
<li><code>kms:ViaService</code> 条件: 特定のサービス経由でのみキーの使用を許可します（たとえば S3 経由のみ）。</li>
</ul>

<h3>AWS CloudHSM とカスタムキーストア</h3>
<p><b>AWS CloudHSM</b> は、FIPS 140-2 または 140-3 レベル 3 の検証を受けた<b>シングルテナント</b>（お客様専用）の HSM を提供します。アルゴリズムとキーを完全に制御でき、AWS はキーにアクセスできません。規制で<b>専用のハードウェア</b>や自己管理の HSM、PKCS #11 などの標準が求められる場合に選びます。その代わり、クラスター、HSM ユーザー、バックアップを自分で管理するため、KMS より運用が重くなります。専用の HSM を持ちつつ AWS サービスとの KMS 統合も維持したい場合は、CloudHSM クラスターを基盤とする KMS の<b>カスタムキーストア</b>を作成します。</p>
<table>
<tr><th>問題文のキーワード</th><th>選択</th></tr>
<tr><td>"least operational overhead"、"integrated with AWS services"、"audit key usage"</td><td>AWS KMS</td></tr>
<tr><td>"dedicated / single-tenant HSM"、"full control of HSM"</td><td>AWS CloudHSM</td></tr>
<tr><td>"keys generated and stored on premises, imported"</td><td>インポートしたキーマテリアルを使う KMS</td></tr>
</table>

<h3>Amazon S3 の保管時の暗号化</h3>
<table>
<tr><th>方式</th><th>キー</th><th>選ぶ場面</th></tr>
<tr><td><b>SSE-S3</b></td><td>S3 が完全に管理</td><td>デフォルト: 2023 年 1 月 5 日以降、すべての新しいオブジェクトが追加料金なしで自動的に暗号化される</td></tr>
<tr><td><b>SSE-KMS</b></td><td>KMS キー（AWS マネージドまたはカスタマーマネージド）</td><td>キーの使用を監査したい、復号の権限を個別に制御したい、自分の方針でローテーションしたい、クロスアカウントで共有したい</td></tr>
<tr><td><b>DSSE-KMS</b></td><td>KMS、2 層の暗号化</td><td>規制で 2 層の暗号化が求められる</td></tr>
<tr><td><b>SSE-C</b></td><td>リクエストごとにお客様がキーを送る。S3 はキーを保存しない</td><td>キーを AWS の外で保持しなければならないが、暗号化は S3 に任せたい。2026 年 4 月以降、新しいバケットでは SSE-C がデフォルトで無効</td></tr>
<tr><td><b>クライアント側の暗号化</b></td><td>アプリケーションがアップロード前に暗号化</td><td>AWS に元のデータを一切見せてはならない</td></tr>
</table>
<ul>
<li><b>S3 バケットキー</b>: S3 から KMS への呼び出し回数を減らし、SSE-KMS のリクエストコストを最大 99% 削減できます。SSE-KMS のバケットへのリクエスト量が多い場合に使います。</li>
<li>暗号化方式を強制する: バケットにデフォルトの暗号化を設定し、暗号化ヘッダーが正しくない PutObject を拒否するバケットポリシーを使います。</li>
<li>HTTPS を強制する: <code>aws:SecureTransport</code> が false のリクエストを拒否するバケットポリシーを使います。</li>
</ul>

<h3>その他のサービスの保管時の暗号化</h3>
<ul>
<li><b>EBS</b>: 暗号化されたボリュームは、ボリューム上の保管データ、インスタンスとボリューム間を移動するデータ、ボリュームから作成したすべてのスナップショット、それらのスナップショットから復元したすべてのボリュームを保護します。<b>デフォルトでの暗号化</b>はリージョンごとの設定で、<b>新しい</b>ボリュームとスナップショットのコピーに適用され、既存のボリュームには影響しません。暗号化されていないボリューム: スナップショット → 暗号化を有効にしてスナップショットをコピー → 新しいボリュームを作成。</li>
<li><b>RDS</b>: 既存の DB インスタンスの暗号化を<b>その場で有効にすることはできません</b>。暗号化されていないインスタンス: スナップショットを作成 → 暗号化されたスナップショットとしてコピー → 新しいインスタンスとして復元。現在の RDS ユーザーガイドには、ダウンタイムがより短い方法として、ブルー/グリーンデプロイと、<b>同じリージョンに</b>暗号化されたリードレプリカを作成して昇格する方法も記載されています（古い学習教材では不可能とされていることがよくあります）。暗号化されたインスタンスから、暗号化されていないリードレプリカは作れません。別のリージョンのレプリカには、レプリカ側のリージョンの KMS キーを使います。</li>
<li><b>DynamoDB</b>: すべてのデータは常に保管時に暗号化されます。AWS 所有のキー（デフォルト）、AWS マネージドキー、カスタマーマネージドキーから選びます。</li>
<li><b>EFS</b>: 保管時の暗号化の設定は、ファイルシステムの作成後に変更できません。転送中の暗号化は、EFS マウントヘルパー (TLS) でマウントするときに有効になります。</li>
<li>暗号化されたスナップショット（EBS、RDS）の他のアカウントとの<b>共有</b>: スナップショットは<b>カスタマーマネージドキー</b>で暗号化されている必要があり、そのキーも共有しなければなりません。デフォルトの AWS マネージドキーで暗号化されたスナップショットは共有できません。暗号化されたスナップショットはパブリックにできません。</li>
</ul>
<div class="box trap"><b>⚠️ よくあるひっかけ</b>
<p>「実行中の RDS インスタンスで暗号化を有効にする」ためにインスタンスを変更する: そのようなオプションはありません。「暗号化されたスナップショットを別のリージョンにコピーする」: KMS キーはリージョン単位なので、コピー先のリージョンのキーを指定する必要があります（またはマルチリージョンキーを使う）。「ユーザーに s3:GetObject の権限があるのに、SSE-KMS のオブジェクトで AccessDenied になる」: キーに対する <code>kms:Decrypt</code> がありません。</p>
</div>

<h3>転送中の暗号化: TLS と AWS Certificate Manager</h3>
<ul>
<li><b>ACM</b> は、統合サービス（<b>Elastic Load Balancing、CloudFront、API Gateway</b>…）向けに TLS 証明書を発行、保存、デプロイします。ACM のパブリック証明書は無料です。</li>
<li><b>マネージド更新</b>: ACM は自ら発行した証明書を自動で更新します（DNS 検証なら CNAME レコードを残しておくだけで十分）。ACM のパブリック証明書の有効期間は現在 <b>198 日</b>で、ACM は有効期限の 45 日前に更新プロセスを開始します。</li>
<li>他所から<b>インポート</b>した証明書: ACM は<b>自動で更新しません</b>。有効期限を追跡し（ACM は EventBridge にイベントを送信し、確認用の Config ルールもある）、再度インポートする必要があります。</li>
<li>ACM の証明書は<b>リージョン単位</b>のリソースです。<b>CloudFront</b> で使うには <b>米国東部（バージニア北部）</b>でリクエストまたはインポートする必要があり、ALB で使うには ALB のリージョンで行います。</li>
<li>内部用の証明書（プライベートなドメイン名、マイクロサービス間の mTLS）: <b>AWS Private CA</b>。</li>
<li>TLS をどこで終端するか: ALB や CloudFront が復号（TLS 終端）し、その後バックエンドへ再暗号化できます。途中で復号しないエンドツーエンドの暗号化が必要なら、<b>TCP リスナーを使う NLB</b>（パススルー）を使い、証明書を宛先のマシンに置きます。</li>
</ul>

<h3>ローテーション: キー、シークレット、証明書</h3>
<table>
<tr><th>対象</th><th>仕組み</th></tr>
<tr><td>AWS マネージドキー</td><td>毎年自動</td></tr>
<tr><td>カスタマーマネージドキー（対称、KMS が生成）</td><td>自動ローテーションを有効にするか、オンデマンドでローテーション</td></tr>
<tr><td>非対称キー、HMAC キー、カスタムキーストア</td><td>手動: 新しいキーを作成し、エイリアスを向け直す</td></tr>
<tr><td>データベースのパスワード、API キー</td><td>Secrets Manager のローテーション</td></tr>
<tr><td>ACM が発行した証明書</td><td>マネージド更新</td></tr>
<tr><td>インポートした証明書</td><td>自分で更新して再インポート</td></tr>
<tr><td>IAM ユーザーのアクセスキー</td><td>自分でローテーション。ロールに置き換えるのがより良い</td></tr>
</table>
<div class="box example"><b>🍰 例: BanhNgon</b>
<p>BanhNgon の注文データは Aurora にあり、自動ローテーションを有効にしたカスタマーマネージドキー「banhngon-orders」で暗号化されています。キーポリシーでは、セキュリティチーム（キー管理者）とアプリケーションのロール（Encrypt と Decrypt のみ）を分けています。PDF の請求書は SSE-KMS で S3 に保存し、S3 バケットキーで KMS の料金を抑えています。ウェブサイトは ACM の証明書を使い、CloudFront 用にバージニア北部に 1 つ、ALB 用にシンガポールに 1 つあり、どちらも自動で更新されます。</p>
</div>

<div class="box exam"><b>🎯 試験でよく問われること</b><ul>
<li>"audit who used the encryption key / control rotation" → <b>カスタマーマネージドキーを使う SSE-KMS</b></li>
<li>"encryption with no key management effort" → <b>SSE-S3</b> または AWS マネージドキー</li>
<li>"dedicated single-tenant HSM" → <b>AWS CloudHSM</b></li>
<li>"encrypt an existing unencrypted RDS DB / EBS volume" → <b>スナップショット → 暗号化したコピー → 復元</b></li>
<li>"share encrypted snapshot with another account" → カスタマーマネージドキー + キーポリシーでキーを共有</li>
<li>"HTTPS for ALB / CloudFront with automatic certificate renewal" → <b>ACM</b>（CloudFront: 証明書は us-east-1）</li>
<li>"reduce KMS request costs for S3" → <b>S3 バケットキー</b></li>
<li>"enforce HTTPS-only access to bucket" → <code>aws:SecureTransport</code> を使ったバケットポリシー</li>
</ul></div>
`,summary:["カスタマーマネージドキーは完全な制御（キーポリシー、ローテーション、監査、クロスアカウント）を与えます。AWS マネージドキーは毎年ローテーションされ、ポリシーは変更できません。","ローテーションしてもキー ID は変わらず、古いキーマテリアルは保持されます。自動ローテーションは KMS が生成した対称キーのみです。","キーへのアクセスにはキーポリシーの許可が必要です。クロスアカウントではキーポリシーと相手アカウントの IAM ポリシーの両方が必要です。","KMS キーの削除には 7〜30 日の待機が必要です。マルチリージョンキーなら、再暗号化せずに別のリージョンで復号できます。","専用のシングルテナント HSM が必要なら CloudHSM、運用を少なくし組み込みの統合を使いたいなら KMS。","S3: デフォルトは SSE-S3、キーの制御と監査が必要なら SSE-KMS、KMS の料金を抑えるには S3 バケットキー。","暗号化されていない RDS と EBS: スナップショット → 暗号化したコピー → 復元。暗号化されたスナップショットの共有にはカスタマーマネージドキーが必要です。","ACM は自ら発行した証明書を自動で更新しますが、インポートした証明書は更新しません。CloudFront には米国東部（バージニア北部）の証明書が必要です。"],terms:[["encryption at rest","保管時のデータの暗号化"],["envelope encryption","データをデータキーで暗号化し、そのデータキーを KMS キーで暗号化する方式"],["customer managed key","お客様が作成し、完全に管理する KMS キー"],["AWS managed key","AWS が 1 つのサービス用にお客様のアカウント内に作成する KMS キー"],["key policy","KMS キーのリソースベースのポリシー"],["grant","KMS キーを使う権限を、通常は一時的に与える仕組み"],["key rotation","キーのローテーション: キーマテリアルを新しいものに置き換えること"],["key material","暗号化に実際に使われる秘密のビット列"],["single-tenant","1 つのお客様専用であること"],["TLS termination","TLS を復号する地点（たとえばロードバランサー）"],["managed renewal","ACM による証明書の自動更新"],["multi-Region key","同じキーマテリアルを持つコピーが複数のリージョンにある KMS キー"]]};
L.course["1-10"]={title:"データ保護: S3 のアクセス、保持、バックアップ、レプリケーション、データガバナンス",goals:["S3 のデータアクセスポリシーを設計できる（バケットポリシー、ブロックパブリックアクセス、アクセスポイント、署名付き URL）","保持と削除防止の要件を満たせる（バージョニング、MFA Delete、Object Lock、ライフサイクル）","復旧のためのデータのバックアップとレプリケーションを設計できる（AWS Backup、Vault Lock、S3 レプリケーション、スナップショット）","データを分類し、ガバナンスを効かせられる（Macie、タグ、Lake Formation）"],html:`
<h3>データセキュリティの 4 つの問い</h3>
<p>タスク 1.3 は 4 つの問いを中心にしています。データに<b>誰がアクセスできるか</b>（アクセスとガバナンス）、データは<b>どんな種類か</b>（分類）、<b>どのくらい保持しなければならず、削除してよいか</b>（保持）、そして<b>失ったらどう取り戻すか</b>（復旧）です。暗号化はレッスン 1-9 で学びました。</p>

<h3>S3 のアクセス制御</h3>
<table>
<tr><th>ツール</th><th>用途</th></tr>
<tr><td><b>バケットポリシー</b></td><td>バケットのリソースベースのポリシー: クロスアカウントのアクセスを許可し、条件（HTTPS、VPC エンドポイント、組織、暗号化方式）を強制する</td></tr>
<tr><td><b>IAM ポリシー</b></td><td>アカウント内のプリンシパルに権限を与える</td></tr>
<tr><td><b>ブロックパブリックアクセス</b></td><td>パブリックなポリシーや ACL をすべて上書きする安全スイッチ。組織、アカウント、バケット、アクセスポイントのレベルで設定できる</td></tr>
<tr><td><b>オブジェクト所有権</b></td><td>デフォルトは「バケット所有者の強制」: <b>ACL は無効</b>で、バケット所有者がすべてのオブジェクトを所有する。AWS は ACL を無効のままにすることを推奨</td></tr>
<tr><td><b>アクセスポイント</b></td><td>バケットにアタッチする名前付きのエンドポイントで、それぞれに独自のポリシーがある。1 つの VPC からのリクエストだけを受け付けるよう制限できる。多数のアプリケーションで共有するバケットに向いている</td></tr>
<tr><td><b>署名付き URL</b></td><td>バケットポリシーを変更せずに、1 つのオブジェクトに対する<b>期限付き</b>のアップロードまたはダウンロードの権限を与える。URL は作成者の権限を使う</td></tr>
</table>
<ul>
<li>新しいバケット、アクセスポイント、オブジェクトは、デフォルトで<b>パブリックアクセスを許可しません</b>。</li>
<li>署名付き URL: コンソールで作成すると有効期間は 1 分〜12 時間、CLI や SDK では最大 <b>7 日</b>です。一時的な認証情報で作成した場合、認証情報の有効期限が切れると URL も無効になります。</li>
<li>バケットポリシーでよく使う条件: <code>aws:SecureTransport</code>、<code>aws:SourceVpce</code>、<code>aws:PrincipalOrgID</code>、<code>s3:x-amz-server-side-encryption</code>。</li>
</ul>
<div class="box idea"><b>🧠 かんたんに言うと</b>
<p>バケットポリシーは倉庫のドアに貼られた規則です。ブロックパブリックアクセスは、規則に何が書かれていても「通りに面したドアは開けない」という遮断機です。署名付き URL は、ちょうど 1 つの品物について発行される、有効期限付きの 1 回限りの入場券です。</p>
</div>

<h3>削除と変更からの保護: バージョニング、MFA Delete、Object Lock</h3>
<ul>
<li><b>S3 バージョニング</b>: すべてのバージョンを保持します。オブジェクトを削除しても<b>削除マーカー</b>が追加されるだけで、古いバージョンは残り、復元できます。一度有効にすると、バケットはバージョニングされていない状態には戻れず、<b>停止</b>だけが可能です。</li>
<li><b>MFA Delete</b>: <b>バージョンを完全に削除する</b>とき、または<b>バージョニングの状態を変更する</b>ときに、追加の MFA コードを求めます。有効にできるのは、<b>ルートアカウント</b>を使うバケット所有者だけです。</li>
<li><b>S3 Object Lock</b>: <b>WORM</b>（write once, read many）モデルで、バケットでバージョニングが有効になっている必要があります。既存のバケットでも有効にできます。</li>
</ul>
<table>
<tr><th>Object Lock</th><th>動作</th></tr>
<tr><td><b>コンプライアンスモード</b></td><td>保持期間中は、ルートユーザーを含め<b>誰も</b>保護されたバージョンを上書きまたは削除できない。保持期間を短縮することもできない</td></tr>
<tr><td><b>ガバナンスモード</b></td><td>一般のユーザーは削除できない。特別な <code>s3:BypassGovernanceRetention</code> 権限を持つ人は回避できる</td></tr>
<tr><td><b>リーガルホールド</b></td><td>保持期間と同様に保護するが、<b>有効期限がない</b>。解除されるまで続く</td></tr>
</table>
<div class="box trap"><b>⚠️ よくあるひっかけ</b>
<p>「規制要件: 管理者を含め誰も 7 年間削除してはならない」→ Object Lock の<b>コンプライアンスモード</b>。問題文が「一部の管理者は必要に応じて削除できる」としているなら → ガバナンスモード。バージョニングだけでは不十分です。権限を持つ人は個々のバージョンを削除できてしまうからです。</p>
</div>

<h3>保持とライフサイクル</h3>
<ul>
<li><b>S3 ライフサイクル</b>: ルールは<b>移行アクション</b>（オブジェクトの経過日数に応じてストレージクラスを移す。たとえば低コストの長期保存のために S3 Glacier Deep Archive へ）と<b>有効期限アクション</b>（保持期間が終わったら削除）で構成されます。バージョニングされたバケットでは、古いバージョンにいつまでも料金を払わないよう、非現行バージョン用のルールも追加します。</li>
<li>ログの保持: CloudWatch Logs のロググループに保持期間を設定します。S3 にある CloudTrail のログにはライフサイクルを使います。</li>
<li>データベース: 自動バックアップの保持期間。DynamoDB の TTL は期限切れの項目を自動で削除します。</li>
<li><b>Amazon Data Lifecycle Manager</b>: EBS スナップショットと AMI をスケジュールに従って自動で作成・削除します。</li>
</ul>

<h3>データのバックアップと復旧</h3>
<table>
<tr><th>サービス</th><th>復旧の仕組み</th></tr>
<tr><td>Amazon RDS、Aurora</td><td>ポイントインタイムリカバリ付きの自動バックアップ。保持期間は <b>0〜35 日</b>（0 は無効）。手動スナップショットは削除するまで保持される</td></tr>
<tr><td>DynamoDB</td><td>ポイントインタイムリカバリ: 最大で直近 <b>35 日間</b>の任意の秒に復元。長期保持にはオンデマンドバックアップ</td></tr>
<tr><td>EBS</td><td>スナップショット（増分。AWS が管理する S3 に保存）。他のリージョンやアカウントにコピーできる</td></tr>
<tr><td>S3</td><td>バージョニング、レプリケーション、AWS Backup</td></tr>
<tr><td>誤って削除した EBS ボリューム、スナップショット、AMI</td><td><b>ごみ箱</b>: 設定した保持期間内なら復元できる</td></tr>
</table>
<p><b>AWS Backup</b> は、<b>バックアッププラン</b>（スケジュール、保持期間、コールドストレージへのライフサイクル）を使って、多数のサービス（EBS、RDS、Aurora、DynamoDB、EFS、FSx、S3…）のデータ保護を一元化・自動化します。試験で点になるポイント:</p>
<ul>
<li>組織内での<b>クロスリージョンコピー</b>と<b>クロスアカウントコピー</b>: 別のアカウントにあるコピーは、メインのアカウントが侵害されても安全です（ランサムウェア対策）。</li>
<li>Organizations の<b>バックアップポリシー</b>: 1 か所からすべてのアカウントにバックアッププランを適用します。</li>
<li><b>AWS Backup Vault Lock</b>: バックアップボールトの WORM。<b>コンプライアンスモード</b>: 猶予期間（最低 3 日）を過ぎると、ボールトとロックは変更不可になり、AWS を含めどのユーザーも変更や削除ができません。<b>ガバナンスモード</b>: 十分な IAM 権限を持つ人はロックを解除できます。</li>
</ul>

<h3>データのレプリケーション: S3 レプリケーション</h3>
<ul>
<li><b>クロスリージョンレプリケーション (CRR)</b>: 別のリージョンのバケットにコピーします。DR、地理的な距離に関するコンプライアンス、レイテンシーの低減に使います。<b>同一リージョンレプリケーション (SRR)</b>: ログを集約したり、同じリージョン内の別アカウントにコピーを分けたりします。</li>
<li>レプリケーション元とレプリケーション先の両方のバケットで<b>バージョニングが有効</b>である必要があります。レプリケーション先のバケットは別のアカウントのものでもかまいません（保護を強めるには、レプリカの所有権をレプリケーション先のアカウントに変更します）。</li>
<li>レプリケーションは有効にした時点以降の<b>新しいオブジェクト</b>にのみ適用されます。既存のオブジェクトには <b>S3 バッチレプリケーション</b>を使います。</li>
<li><b>削除マーカーはデフォルトではレプリケートされない</b>ため、レプリケーション元での削除はレプリケーション先に自動では広がりません。</li>
<li><b>S3 Replication Time Control (S3 RTC)</b>: 時間の確約が必要な場合に使います。ほとんどのオブジェクトを数秒でレプリケートし、<b>15 分</b>以内の SLA があります。</li>
<li>SSE-KMS のオブジェクト: KMS で暗号化されたオブジェクトをレプリケートするオプションを有効にし、レプリケーション先のリージョンの KMS キーを指定する必要があります。</li>
</ul>
<p>レプリケーションは<b>バックアップの代わりにはなりません</b>。誤って上書きされたデータも、そのままレプリケートされます。バージョニング（古いバージョンに戻す）とレプリケーション（リージョンの喪失への備え）を組み合わせましょう。</p>

<h3>データの分類とガバナンス</h3>
<ul>
<li><b>データ分類</b>: 機密度（パブリック、社内、機密、極秘）を決め、それに応じた管理策を適用します。<b>Amazon Macie</b> は S3 内の機密データを自動で検出します。<b>タグ</b>は分類ラベルを記録し、ポリシー (ABAC)、ライフサイクル、レポートがそれを利用します。</li>
<li><b>AWS Lake Formation</b>: S3 上のデータレイクの権限を一元管理し、<b>列、行、セル</b>のレベルまで制御して、Athena、Redshift Spectrum、EMR、Glue に適用します。「アナリストには一部の列しか見せない」場合に使います。</li>
<li>データアクセスの監査: CloudTrail のデータイベント、S3 サーバーアクセスログ。</li>
<li>設定の監視: IAM Access Analyzer for S3（パブリックまたは外部と共有されたバケット）、Config ルール、Macie。</li>
</ul>
<div class="box example"><b>🍰 例: BanhNgon</b>
<p>法律により、BanhNgon は電子請求書を 10 年間、変更も削除もせずに保持しなければなりません。Minh は請求書のバケットに、10 年間のコンプライアンスモードの Object Lock、1 年後に S3 Glacier Deep Archive へ移すライフサイクル、2 つ目のリージョンへの CRR を設定しました。データベースと EFS は AWS Backup で毎日バックアップされ、Vault Lock を設定した専用の「Backup」アカウントにコピーされます。お客様がアップロードしたプロフィール写真は Macie が毎週スキャンし、身分証明書を含むバケットには「restricted」タグが付きます。マーケティングチームは Lake Formation を通じてデータレイクにクエリを実行し、電話番号の列は見えません。</p>
</div>

<div class="box exam"><b>🎯 試験でよく問われること</b><ul>
<li>"WORM / cannot be deleted by anyone including root for N years" → <b>S3 Object Lock のコンプライアンスモード</b></li>
<li>"protect against accidental deletion, recover previous versions" → <b>S3 バージョニング</b>（+ MFA Delete）</li>
<li>"temporary access to a private object for an external user" → <b>署名付き URL</b></li>
<li>"centralized backup across services and accounts" → <b>AWS Backup</b>、"immutable backups" → <b>Vault Lock</b></li>
<li>"replicate objects to another Region within a predictable time" → <b>CRR + S3 RTC</b></li>
<li>"column-level permissions on a data lake" → <b>Lake Formation</b></li>
<li>"ensure no bucket in the account can be made public" → <b>アカウントレベルのブロックパブリックアクセス</b>（または組織レベル）</li>
<li>"different access policies for many applications on one bucket" → <b>S3 アクセスポイント</b></li>
</ul></div>
`,summary:["S3 はデフォルトでプライベートで、ACL は無効です。ブロックパブリックアクセスはパブリックなポリシーを上書きする遮断機で、組織、アカウント、バケットのレベルで設定します。","署名付き URL は、作成者の権限を使って 1 つのオブジェクトへの期限付きアクセスを与えます。CLI や SDK では最大 7 日です。","バージョニングは誤削除を防ぎ、MFA Delete は完全な削除に MFA を求め、Object Lock のコンプライアンスモードはルートユーザーさえもブロックします。","ライフサイクル: 移行でストレージクラスを移し、有効期限で保持期間の終わったオブジェクトを削除します。","AWS Backup はバックアップを一元化し、クロスリージョンとクロスアカウントのコピーを行います。Vault Lock のコンプライアンスモードでバックアップを変更不可にします。","S3 レプリケーションには両方のバケットでバージョニングが必要で、新しいオブジェクトにのみ適用され、デフォルトでは削除マーカーをレプリケートしません。","Macie は S3 内の機密データを分類し、Lake Formation はデータレイクの列、行、セルまで権限を設定します。"],terms:[["data retention","データ保持: 定められた期間データを保持すること"],["data classification","データ分類: 機密度に応じてデータを分類すること"],["WORM","1 回書き込み、何度も読み取り: 変更も削除もできない"],["legal hold","解除されるまでオブジェクトを無期限に保持すること"],["delete marker","バージョニングされたバケットで、オブジェクトが削除されたことを示すマーカー"],["presigned URL","1 つのオブジェクトにアクセスするための、署名付きで期限のある URL"],["point-in-time recovery","保持期間内の任意の時点に復元すること"],["backup vault","AWS Backup の復旧ポイントを保存する場所"],["immutable","変更不可: 変更も削除もできない"],["cross-Region replication","別のリージョンへのレプリケーション"],["fine-grained access control","きめ細かなアクセス制御（列や行のレベルまで）"],["data governance","データガバナンス: 誰がどのデータをどう使えるかを管理すること"]]};
})();
