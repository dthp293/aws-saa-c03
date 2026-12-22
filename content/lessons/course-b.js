/* Bài học — module 1: Design Secure Architectures (Domain 1, 30% đề thi SAA-C03).
 * Task 1.1: bài 1-1 → 1-3 · Task 1.2: bài 1-4 → 1-8 · Task 1.3: bài 1-8 → 1-10.
 * Mỗi bài: { id, module, title, mins, goals[], html, summary[], terms[[en, vi]] }. Câu hỏi gắn với bài qua content/tags.js. */
(window.CLF.course = window.CLF.course || []).push(
  // ───────────────────────── 1-1 ─────────────────────────
  {
    id: "1-1",
    module: 1,
    title: "IAM cho kiến trúc sư: user, group, role, policy và least privilege",
    mins: 22,
    goals: [
      "Thiết kế mô hình phân quyền linh hoạt bằng IAM user, group, role và policy",
      "Hiểu cách AWS đánh giá policy: implicit deny, explicit deny, permissions boundary",
      "Áp dụng best practice cho root user và IAM user (MFA, không dùng access key dài hạn)",
      "Nhắc lại shared responsibility model ở góc nhìn người thiết kế",
    ],
    html: `
<h3>Từ CLF lên SAA: câu hỏi đổi từ "là gì" sang "thiết kế thế nào"</h3>
<p>Ở CLF-C02 bạn chỉ cần biết IAM user, group, role, policy <i>là gì</i>. Ở SAA-C03, đề đưa ra một tình huống có ràng buộc ("least privilege", "no long-term credentials", "least operational overhead") và hỏi <b>thiết kế nào đáp ứng đủ</b>. Domain 1 chiếm <b>30%</b> số câu tính điểm, nhiều nhất trong 4 domain, và phần IAM xuất hiện trong gần như mọi câu về bảo mật.</p>
<div class="box idea"><b>🧠 Hiểu đơn giản</b>
<p>Coi tài khoản AWS như một tòa nhà văn phòng. <b>IAM user</b> là thẻ nhân viên cố định. <b>Group</b> là phòng ban: phát quyền theo phòng thay vì từng người. <b>Role</b> là thẻ khách tạm thời: ai được tin tưởng thì mượn, hết giờ thẻ tự vô hiệu. <b>Policy</b> là tờ giấy ghi "thẻ này mở được cửa nào".</p>
</div>

<h3>Bốn khối cơ bản và khi nào dùng</h3>
<table>
<tr><th>Thành phần</th><th>Bản chất</th><th>Dùng khi</th></tr>
<tr><td><b>IAM user</b></td><td>Danh tính có credential dài hạn (password, access key)</td><td>Hạn chế dùng: chỉ khi công cụ bên ngoài không hỗ trợ role hoặc federation</td></tr>
<tr><td><b>IAM group</b></td><td>Tập hợp user để gắn policy chung. Group không phải principal, không lồng nhau</td><td>Phân quyền theo chức năng công việc</td></tr>
<tr><td><b>IAM role</b></td><td>Danh tính không có credential dài hạn; ai "assume" thì nhận credential tạm thời</td><td>EC2/Lambda/ECS gọi AWS, cross-account, federation, AWS service làm việc thay bạn</td></tr>
<tr><td><b>Policy</b></td><td>Tài liệu JSON: Effect, Action, Resource, Condition (và Principal với resource-based policy)</td><td>Luôn luôn: mọi quyền đều đến từ policy</td></tr>
</table>
<p>AWS khuyến nghị: <b>con người</b> đăng nhập qua federation (IAM Identity Center hoặc identity provider) để nhận credential tạm thời; <b>workload</b> chạy trên AWS dùng IAM role. Access key dài hạn của IAM user là phương án cuối cùng.</p>

<h3>Các loại policy</h3>
<table>
<tr><th>Loại</th><th>Gắn vào đâu</th><th>Tác dụng</th></tr>
<tr><td><b>Identity-based policy</b></td><td>User, group, role</td><td>Cấp quyền cho danh tính. Gồm AWS managed, customer managed và inline policy</td></tr>
<tr><td><b>Resource-based policy</b></td><td>Tài nguyên (S3 bucket, SQS queue, KMS key, Lambda function…)</td><td>Cấp quyền cho principal được nêu tên, kể cả principal ở account khác</td></tr>
<tr><td><b>Permissions boundary</b></td><td>User hoặc role</td><td>Giới hạn trần: không cấp quyền, chỉ chặn bớt</td></tr>
<tr><td><b>Service control policy (SCP)</b></td><td>Organization root, OU, account</td><td>Giới hạn trần cho cả account (bài 1-3)</td></tr>
<tr><td><b>Session policy</b></td><td>Truyền vào khi assume role</td><td>Thu hẹp quyền của riêng phiên đó</td></tr>
</table>
<p><b>AWS managed policy</b> tiện để bắt đầu nhưng thường rộng hơn mức cần. Muốn đúng least privilege thì viết <b>customer managed policy</b> riêng cho use case. <b>Inline policy</b> dính chặt vào một danh tính, chỉ dùng khi muốn quan hệ 1-1 nghiêm ngặt.</p>

<h3>AWS quyết định Allow hay Deny như thế nào</h3>
<div class="flow"><span>Mặc định: implicit deny</span><span>Có explicit Deny ở bất kỳ policy nào? → Deny</span><span>SCP, permissions boundary, session policy đều cho phép?</span><span>Có Allow ở identity-based hoặc resource-based policy? → Allow</span></div>
<ul>
<li><b>Explicit deny luôn thắng</b>: một câu Deny trong bất kỳ policy nào ghi đè mọi Allow.</li>
<li>Trong <b>cùng một account</b>, quyền thực tế là <b>hợp</b> (union) của identity-based và resource-based policy: một trong hai Allow là đủ.</li>
<li>Với <b>permissions boundary</b> và <b>SCP</b>, quyền thực tế là <b>giao</b> (intersection): cả boundary, SCP và identity-based policy đều phải cho phép.</li>
<li><b>Khác account</b>: phải có policy cho phép ở <b>cả hai phía</b> (bài 1-2).</li>
</ul>
<div class="box trap"><b>⚠️ Bẫy hay gặp</b>
<p>Permissions boundary và SCP <b>không bao giờ cấp quyền</b>. Gắn boundary "cho phép S3 và EC2" cho một role chưa có identity-based policy thì role đó vẫn không làm được gì. Ngược lại, gắn AdministratorAccess cho role có boundary chỉ gồm S3 thì role chỉ dùng được S3.</p>
</div>

<h3>Least privilege trong thực tế</h3>
<ul>
<li><b>Condition</b> để siết thêm: <code>aws:SourceIp</code> (chỉ từ dải IP công ty), <code>aws:MultiFactorAuthPresent</code> (bắt buộc MFA cho thao tác nhạy cảm), <code>aws:SecureTransport</code> (chỉ HTTPS), <code>aws:RequestedRegion</code> (chỉ Region cho phép), <code>aws:PrincipalOrgID</code> (chỉ principal trong organization).</li>
<li><b>ABAC</b> (attribute-based access control): cấp quyền dựa trên tag, ví dụ chỉ cho thao tác với tài nguyên có tag <code>project</code> trùng tag của principal. Thêm dự án mới không phải viết policy mới.</li>
<li><b>IAM Access Analyzer</b>: tìm tài nguyên đang chia sẻ ra ngoài account hoặc organization, tìm quyền không dùng (unused access), kiểm tra cú pháp policy và sinh policy least privilege từ hoạt động ghi trong CloudTrail.</li>
<li><b>Last accessed information</b>: xem dịch vụ nào một role thật sự đã dùng để cắt bớt quyền thừa.</li>
<li><b>Permissions boundary</b> để ủy quyền: cho developer tự tạo role cho ứng dụng nhưng bắt buộc gắn boundary, nên họ không thể tự nâng quyền vượt trần.</li>
</ul>
<div class="box example"><b>🍰 Ví dụ: BánhNgon</b>
<p>BánhNgon nay là nền tảng đặt bánh toàn quốc với 40 kỹ sư. Minh, giờ là solutions architect, không muốn đội platform phải tạo từng role cho từng microservice. Cậu cho developer quyền <code>iam:CreateRole</code> kèm điều kiện role mới <b>phải có permissions boundary</b> "BanhNgonAppBoundary" (chỉ S3, DynamoDB, SQS của đúng dự án). Developer tự phục vụ, còn trần quyền vẫn do Minh nắm.</p>
</div>

<h3>Bảo vệ root user và IAM user</h3>
<ul>
<li><b>Root user</b>: không dùng cho việc hằng ngày, chỉ dùng cho số ít việc bắt buộc cần root. Bật MFA (ưu tiên loại chống phishing như passkey, security key), không tạo access key cho root.</li>
<li>Trong AWS Organizations có thể <b>quản lý root tập trung</b>: xóa hẳn credential root của member account và thực hiện các tác vụ đặc quyền từ management account. Account mới tạo trong organization mặc định không có credential root.</li>
<li><b>IAM user</b> (khi buộc phải có): bật MFA, đặt password policy, đổi access key khi cần (ví dụ nhân viên nghỉ việc), xóa user và key không dùng.</li>
<li>Việc chỉ root làm được mà đề hay nhắc: bật <b>MFA delete</b> cho S3 bucket, sửa bucket policy đã lỡ Deny tất cả, đóng account độc lập.</li>
</ul>

<h3>Shared responsibility model ở tầm kiến trúc</h3>
<p>AWS chịu trách nhiệm bảo mật <b>của</b> cloud (data center, phần cứng, hypervisor, hạ tầng dịch vụ managed). Bạn chịu trách nhiệm bảo mật <b>trong</b> cloud. Ranh giới dịch chuyển theo loại dịch vụ:</p>
<table>
<tr><th>Loại dịch vụ</th><th>Bạn lo</th><th>AWS lo</th></tr>
<tr><td>EC2 (IaaS)</td><td>Vá OS, firewall (security group), ứng dụng, dữ liệu, IAM</td><td>Hạ tầng vật lý, hypervisor</td></tr>
<tr><td>RDS, ECS trên Fargate (managed)</td><td>Cấu hình mạng, quyền truy cập, mã hóa, dữ liệu</td><td>Thêm: vá OS và engine, hạ tầng nền</td></tr>
<tr><td>S3, DynamoDB, Lambda (serverless)</td><td>Policy, mã hóa, phân loại dữ liệu, code</td><td>Toàn bộ nền tảng</td></tr>
</table>
<p>Dù dùng dịch vụ nào, <b>dữ liệu và cấu hình quyền truy cập luôn là việc của bạn</b>. Câu SAA thường cài ý này: chọn dịch vụ managed để "giảm operational overhead" nghĩa là đẩy phần vá lỗi sang AWS.</p>

<div class="box exam"><b>🎯 Đề thi hay hỏi</b><ul>
<li>"application on EC2 needs access to S3, no credentials stored" → <b>IAM role</b> gắn qua instance profile</li>
<li>"developers create roles but must not escalate privileges" → <b>permissions boundary</b></li>
<li>"identify resources shared with external accounts" → <b>IAM Access Analyzer</b></li>
<li>"require MFA for sensitive API calls" → Condition <code>aws:MultiFactorAuthPresent</code></li>
<li>"user has Allow but still denied" → tìm <b>explicit Deny</b>, SCP hoặc permissions boundary</li>
<li>"scale permissions by project tags without new policies" → <b>ABAC</b> với tag</li>
</ul></div>
`,
    summary: [
      "Con người dùng federation và credential tạm thời; workload dùng IAM role; IAM user có access key dài hạn là phương án cuối.",
      "Mặc định là implicit deny; explicit Deny ở bất kỳ policy nào luôn thắng mọi Allow.",
      "Permissions boundary và SCP chỉ giới hạn trần, không cấp quyền; quyền thực tế là phần giao với identity-based policy.",
      "Trong cùng account, identity-based hoặc resource-based policy cho phép là đủ; khác account thì cả hai phía phải cho phép.",
      "Root user: bật MFA, không tạo access key, chỉ dùng cho việc bắt buộc; trong Organizations có thể quản lý root tập trung.",
      "IAM Access Analyzer tìm chia sẻ ra ngoài, quyền không dùng và giúp sinh policy least privilege.",
      "Dữ liệu và cấu hình quyền truy cập luôn là trách nhiệm của khách hàng, kể cả với dịch vụ serverless.",
    ],
    terms: [
      ["least privilege", "quyền tối thiểu: chỉ cấp đúng quyền cần cho công việc"],
      ["identity-based policy", "policy gắn vào user, group hoặc role"],
      ["resource-based policy", "policy gắn vào tài nguyên, có phần tử Principal"],
      ["permissions boundary", "giới hạn trần quyền của một user hoặc role"],
      ["explicit deny", "câu Deny viết rõ trong policy, luôn thắng Allow"],
      ["implicit deny", "từ chối mặc định khi không có Allow nào"],
      ["ABAC", "phân quyền dựa trên thuộc tính (tag)"],
      ["instance profile", "vỏ bọc để gắn IAM role vào EC2 instance"],
      ["IAM Access Analyzer", "công cụ phân tích truy cập từ bên ngoài và quyền không dùng"],
      ["long-term credentials", "credential dài hạn như password, access key"],
    ],
  },
  // ───────────────────────── 1-2 ─────────────────────────
  {
    id: "1-2",
    module: 1,
    title: "Role, AWS STS, cross-account access và federation",
    mins: 24,
    goals: [
      "Thiết kế truy cập cross-account bằng IAM role và AWS STS, biết khi nào dùng resource-based policy thay thế",
      "Hiểu trust policy, external ID và vấn đề confused deputy",
      "Chọn đúng cách federation: IAM Identity Center, SAML 2.0, OIDC, Amazon Cognito",
      "Quyết định khi nào nên nối directory (Active Directory) với IAM role",
    ],
    html: `
<h3>Role hoạt động thế nào: hai policy và một lời gọi STS</h3>
<p>Mỗi IAM role có hai phần: <b>trust policy</b> (ai được assume role này) và <b>permissions policy</b> (assume xong thì làm được gì). Khi một principal gọi <b>AWS Security Token Service (AWS STS)</b> với <code>AssumeRole</code>, STS trả về <b>credential tạm thời</b> gồm access key, secret key và session token, tự hết hạn.</p>
<div class="flow"><span>Principal (user, role, service)</span><span>sts:AssumeRole</span><span>Trust policy cho phép?</span><span>Credential tạm thời</span><span>Gọi AWS với quyền của role</span></div>
<div class="box idea"><b>🧠 Hiểu đơn giản</b>
<p>Assume role giống như cởi áo nhân viên công ty mình và mặc áo khách của công ty đối tác: trong lúc mặc áo khách bạn <b>chỉ có quyền của áo khách</b>, không mang theo quyền cũ. Hết giờ thì phải trả áo.</p>
</div>

<h3>Thời hạn phiên và role chaining</h3>
<ul>
<li>Phiên <code>AssumeRole</code> mặc định dài <b>1 giờ</b>, tối thiểu 15 phút. Mỗi role có thiết lập <b>maximum session duration</b> từ <b>1 đến 12 giờ</b>.</li>
<li><b>Role chaining</b> (dùng credential của role này để assume role khác) bị giới hạn phiên <b>tối đa 1 giờ</b>.</li>
<li>Ứng dụng trên EC2, ECS, EKS, Lambda nhận credential tạm thời của role và AWS <b>tự làm mới</b>, ứng dụng không cần gọi lại AssumeRole.</li>
</ul>
<table>
<tr><th>API của STS</th><th>Ai dùng</th></tr>
<tr><td><code>AssumeRole</code></td><td>IAM user hoặc role (cùng account hoặc cross-account)</td></tr>
<tr><td><code>AssumeRoleWithSAML</code></td><td>Người dùng đã xác thực qua identity provider SAML 2.0 (ví dụ AD FS)</td></tr>
<tr><td><code>AssumeRoleWithWebIdentity</code></td><td>Người dùng hoặc workload có token OIDC (ví dụ pipeline CI/CD bên ngoài, pod trên EKS)</td></tr>
</table>

<h3>Cross-account access: hai cách</h3>
<table>
<tr><th></th><th>Assume role ở account đích</th><th>Resource-based policy</th></tr>
<tr><td>Cách làm</td><td>Account B tạo role, trust account A. Principal ở A được cấp <code>sts:AssumeRole</code></td><td>Tài nguyên ở B (S3 bucket, KMS key, SQS queue…) có policy nêu principal của A</td></tr>
<tr><td>Quyền khi truy cập</td><td>Chỉ còn quyền của role ở B trong suốt phiên</td><td>Giữ nguyên quyền ở account A, đồng thời chạm được tài nguyên ở B</td></tr>
<tr><td>Hợp với</td><td>Mọi dịch vụ; quản trị nhiều account; bên thứ ba</td><td>Dịch vụ có resource-based policy; cần đọc ở A và ghi sang B trong cùng một thao tác</td></tr>
</table>
<p>Dù cách nào, cross-account luôn cần <b>cả hai phía cho phép</b>: bên đích (trust policy hoặc resource-based policy) và bên nguồn (identity-based policy của principal). Thiếu một phía là request thất bại.</p>
<div class="box trap"><b>⚠️ Bẫy hay gặp</b>
<p>Đề cho "Lambda ở account A cần copy object từ bucket ở A sang bucket ở B". Nếu Lambda assume role ở B thì mất quyền đọc bucket ở A. Cách gọn là <b>bucket policy ở B</b> cho phép execution role của Lambda, cộng identity-based policy của role đó cho phép ghi vào bucket B.</p>
</div>

<h3>Bên thứ ba và external ID</h3>
<p>Khi một công ty SaaS (giám sát, tối ưu chi phí…) cần vào account của bạn: <b>không tạo IAM user và đưa access key</b>. Tạo role, trust account của họ, và thêm điều kiện <code>sts:ExternalId</code> vào trust policy. External ID do bên thứ ba cấp riêng cho từng khách hàng. Mục đích chính của nó là ngăn <b>confused deputy</b>: một khách hàng khác của nhà cung cấp lừa nhà cung cấp dùng role của bạn. External ID không phải bí mật, nó chỉ là dấu hiệu "tôi đang hành động thay đúng khách hàng này".</p>

<h3>Role cho AWS service</h3>
<ul>
<li><b>Service role</b>: role mà một dịch vụ assume để làm việc thay bạn (execution role của Lambda, task role của ECS, instance profile của EC2).</li>
<li><b>Service-linked role</b>: role định sẵn gắn với một dịch vụ, do dịch vụ đó quản lý. SCP không ảnh hưởng tới service-linked role.</li>
<li><code>iam:PassRole</code>: quyền "trao" một role cho dịch vụ. Giới hạn PassRole để người dùng không thể gắn role quyền cao vào EC2 hay Lambda rồi mượn quyền đó.</li>
</ul>

<h3>Federation cho nhân viên (workforce)</h3>
<p><b>Federation</b> nghĩa là danh tính nằm ở hệ thống khác (identity provider, IdP), AWS tin IdP đó và cấp credential tạm thời qua role. Không phải tạo IAM user cho từng người.</p>
<table>
<tr><th>Nhu cầu</th><th>Lựa chọn</th></tr>
<tr><td>Nhân viên đăng nhập một lần vào nhiều AWS account và ứng dụng</td><td><b>AWS IAM Identity Center</b> với permission set; nguồn danh tính là directory có sẵn của Identity Center, Active Directory hoặc IdP ngoài (Okta, Microsoft Entra ID…)</td></tr>
<tr><td>Một account, đã có IdP SAML 2.0, muốn tự quản lý role</td><td>IAM SAML identity provider + <code>AssumeRoleWithSAML</code></td></tr>
<tr><td>Workload ngoài AWS có token OIDC</td><td>IAM OIDC identity provider + <code>AssumeRoleWithWebIdentity</code></td></tr>
<tr><td>Server on-premises có chứng chỉ X.509 từ PKI của công ty</td><td>IAM Roles Anywhere</td></tr>
<tr><td>Khách hàng của ứng dụng web và mobile</td><td><b>Amazon Cognito</b> (bài 1-7), không phải IAM Identity Center</td></tr>
</table>
<p>AWS khuyến nghị IAM Identity Center để quản lý truy cập tập trung cho con người. Trong đề, "single sign-on", "multiple accounts", "existing corporate directory", "least operational overhead" gần như luôn dẫn tới Identity Center.</p>

<h3>Nối với Active Directory: AWS Directory Service</h3>
<table>
<tr><th>Loại</th><th>Là gì</th><th>Chọn khi</th></tr>
<tr><td><b>AWS Managed Microsoft AD</b></td><td>Microsoft Active Directory thật, do AWS vận hành trên cloud</td><td>Cần AD đầy đủ trên AWS, cần <b>trust</b> với AD on-premises, workload Windows (FSx for Windows File Server, RDS for SQL Server)</td></tr>
<tr><td><b>AD Connector</b></td><td>Proxy chuyển yêu cầu đăng nhập về domain controller on-premises</td><td>Muốn giữ toàn bộ danh tính ở on-premises, chỉ cần dịch vụ AWS xác thực với AD sẵn có</td></tr>
<tr><td><b>Simple AD</b></td><td>Directory tương thích AD cơ bản, chạy Samba 4, quy mô nhỏ, giá thấp</td><td>Nhu cầu đơn giản; không hỗ trợ trust và MFA</td></tr>
</table>
<p><b>Khi nào nên federate directory với IAM role?</b> Khi công ty đã có nguồn danh tính (AD, IdP) và muốn: không nhân đôi tài khoản, thu hồi quyền ngay khi nhân viên nghỉ (khóa ở AD là mất quyền AWS), ánh xạ group AD sang role hoặc permission set. Ngược lại, vài người dùng lẻ không có directory thì tạo user trong Identity Center là đủ.</p>
<div class="box example"><b>🍰 Ví dụ: BánhNgon</b>
<p>BánhNgon có Active Directory ở văn phòng và 12 AWS account. Minh bật IAM Identity Center, nối với AD qua AD Connector, rồi gán group "AD-DataTeam" vào permission set "DataAnalyst" trên các account phân tích. Nhân viên đăng nhập bằng tài khoản công ty, chọn account và role trong cổng truy cập. Khi một người nghỉ việc, IT khóa tài khoản AD là xong.</p>
<p>Đối tác kiểm toán bên ngoài thì khác: Minh tạo role chỉ đọc, trust account của họ kèm external ID.</p>
</div>

<div class="box exam"><b>🎯 Đề thi hay hỏi</b><ul>
<li>"third-party vendor needs access to our account" → <b>cross-account IAM role + external ID</b>, không phải access key</li>
<li>"SSO to multiple AWS accounts using corporate credentials" → <b>IAM Identity Center</b></li>
<li>"use on-premises AD identities, no directory data in the cloud" → <b>AD Connector</b></li>
<li>"trust relationship between on-premises AD and AWS" → <b>AWS Managed Microsoft AD</b></li>
<li>"mobile app users sign in with social identity providers" → <b>Amazon Cognito</b></li>
<li>"access resource in another account while keeping own permissions" → <b>resource-based policy</b></li>
<li>"temporary credentials" → <b>AWS STS</b></li>
</ul></div>
`,
    summary: [
      "Role = trust policy (ai được assume) + permissions policy (làm được gì); STS cấp credential tạm thời.",
      "Phiên AssumeRole mặc định 1 giờ; maximum session duration đặt được từ 1 đến 12 giờ; role chaining tối đa 1 giờ.",
      "Cross-account cần cả hai phía cho phép; assume role thì bỏ quyền gốc, resource-based policy thì giữ quyền gốc.",
      "Bên thứ ba: cross-account role kèm external ID để chống confused deputy, không chia sẻ access key.",
      "Nhân viên nhiều account: IAM Identity Center + permission set, nguồn danh tính từ AD hoặc IdP ngoài.",
      "AWS Managed Microsoft AD (AD thật, hỗ trợ trust) · AD Connector (proxy về AD on-premises) · Simple AD (nhỏ, không trust, không MFA).",
      "Khách hàng của ứng dụng dùng Amazon Cognito, không dùng IAM user hay Identity Center.",
    ],
    terms: [
      ["trust policy", "policy của role quy định ai được assume role"],
      ["assume a role", "nhận quyền của role qua credential tạm thời"],
      ["temporary security credentials", "credential tạm thời do STS cấp, tự hết hạn"],
      ["external ID", "mã định danh trong trust policy để chống confused deputy"],
      ["confused deputy", "bên trung gian bị lừa dùng quyền của mình cho kẻ khác"],
      ["role chaining", "dùng credential của một role để assume role khác"],
      ["federation", "tin tưởng danh tính từ identity provider bên ngoài"],
      ["identity provider (IdP)", "hệ thống quản lý và xác thực danh tính"],
      ["permission set", "bộ quyền trong IAM Identity Center, triển khai thành role ở từng account"],
      ["service-linked role", "role định sẵn do một AWS service quản lý"],
      ["workforce identities", "danh tính nhân viên của tổ chức"],
    ],
  },
  // ───────────────────────── 1-3 ─────────────────────────
  {
    id: "1-3",
    module: 1,
    title: "Chiến lược nhiều account: Organizations, SCP, Control Tower, AWS RAM",
    mins: 22,
    goals: [
      "Giải thích vì sao tách workload ra nhiều AWS account và tổ chức chúng bằng OU",
      "Dùng service control policy (SCP) làm guardrail và hiểu những gì SCP không làm được",
      "Biết AWS Control Tower dựng landing zone và các loại control như thế nào",
      "Chia sẻ tài nguyên giữa các account bằng AWS RAM và tập trung log bảo mật",
    ],
    html: `
<h3>Vì sao nhiều account?</h3>
<p>AWS account là <b>ranh giới cô lập mạnh nhất</b>: tách quyền, tách hóa đơn, tách hạn mức dịch vụ và giới hạn phạm vi ảnh hưởng (blast radius) khi có sự cố. Thay vì một account khổng lồ chứa cả dev lẫn production, kiến trúc chuẩn là nhiều account, quản lý tập trung bằng <b>AWS Organizations</b>.</p>
<div class="box idea"><b>🧠 Hiểu đơn giản</b>
<p>Mỗi account là một căn hộ riêng có khóa riêng. Organizations là ban quản lý tòa nhà: gom hóa đơn, đặt nội quy chung (SCP) cho từng tầng (OU). Nội quy chỉ <b>cấm</b>, không phát chìa khóa: muốn vào phòng nào vẫn cần chìa (IAM policy) của căn hộ đó.</p>
</div>

<h3>AWS Organizations: cấu trúc</h3>
<div class="flow"><span>Management account</span><span>Root</span><span>OU (Security, Infrastructure, Workloads, Sandbox…)</span><span>Member account</span></div>
<ul>
<li><b>Management account</b>: tạo organization, trả hóa đơn gộp (consolidated billing). Nên để gần như trống, không chạy workload.</li>
<li><b>Organizational unit (OU)</b>: nhóm account để áp policy chung; OU lồng được nhau.</li>
<li>Hai chế độ: chỉ <b>consolidated billing</b>, hoặc <b>all features</b>. SCP chỉ dùng được khi bật all features.</li>
<li><b>Delegated administrator</b>: giao một member account (thường là account Security) quản trị một dịch vụ cho cả organization, ví dụ GuardDuty, Security Hub, Firewall Manager.</li>
</ul>

<h3>Service control policy (SCP)</h3>
<p>SCP đặt <b>quyền tối đa</b> cho IAM user và role trong các member account. Điểm phải nhớ:</p>
<ul>
<li>SCP <b>không cấp quyền</b>. Vẫn cần IAM policy trong account.</li>
<li>SCP áp lên <b>mọi user và role của member account, kể cả root user</b> của account đó.</li>
<li>SCP <b>không ảnh hưởng management account</b> và không ảnh hưởng <b>service-linked role</b>.</li>
<li>Account chỉ có quyền nào được <b>mọi cấp phía trên</b> (root, các OU cha, chính account) cho phép. Một Deny ở bất kỳ cấp nào là chặn.</li>
<li>Mặc định mọi cấp được gắn policy <b>FullAWSAccess</b>. Cách dùng phổ biến là giữ nó và thêm SCP dạng <b>deny list</b>.</li>
<li>SCP không áp lên principal ở ngoài organization truy cập tài nguyên của bạn. Để đặt trần cho phía <b>tài nguyên</b>, Organizations có thêm <b>resource control policy (RCP)</b>.</li>
</ul>
<table>
<tr><th>Yêu cầu trong đề</th><th>SCP mẫu</th></tr>
<tr><td>Chỉ được dùng một số Region (data residency)</td><td>Deny mọi action khi <code>aws:RequestedRegion</code> không thuộc danh sách, trừ dịch vụ global</td></tr>
<tr><td>Không ai được tắt CloudTrail, GuardDuty, AWS Config</td><td>Deny <code>cloudtrail:StopLogging</code>, <code>cloudtrail:DeleteTrail</code>…</td></tr>
<tr><td>Account không được rời organization</td><td>Deny <code>organizations:LeaveOrganization</code></td></tr>
<tr><td>Cấm tạo tài nguyên không mã hóa hoặc loại instance đắt</td><td>Deny kèm Condition tương ứng</td></tr>
</table>
<div class="box trap"><b>⚠️ Bẫy hay gặp</b>
<p>"Admin của member account có AdministratorAccess vẫn không tạo được EC2 ở Region X" → do SCP. "Gắn SCP Allow s3:* cho OU nhưng user vẫn không đọc được S3" → vì SCP không cấp quyền, user chưa có IAM policy. "SCP gắn ở root nhưng user ở management account vẫn làm được" → SCP không áp lên management account.</p>
</div>

<h3>AWS Control Tower: dựng sẵn landing zone</h3>
<p>Tự tay dựng Organizations, account log, SSO, guardrail cho hàng chục account rất tốn công. <b>AWS Control Tower</b> điều phối Organizations, IAM Identity Center, Service Catalog… để tạo <b>landing zone</b>: môi trường nhiều account theo best practice.</p>
<table>
<tr><th>Tính năng</th><th>Ý nghĩa</th></tr>
<tr><td><b>Landing zone</b></td><td>Môi trường multi-account dựng sẵn, có account lưu log và account audit dùng chung</td></tr>
<tr><td><b>Controls (guardrails)</b></td><td><b>Preventive</b>: chặn trước, triển khai bằng SCP (và RCP). <b>Detective</b>: phát hiện vi phạm, triển khai bằng AWS Config rules. <b>Proactive</b>: kiểm tra tài nguyên trước khi tạo, triển khai bằng CloudFormation hooks</td></tr>
<tr><td><b>Account Factory</b></td><td>Mẫu tạo account mới đã cấu hình chuẩn, tự áp control</td></tr>
<tr><td><b>Dashboard</b></td><td>Nhìn tổng thể account, control và tài nguyên không tuân thủ</td></tr>
</table>
<p>Chọn Control Tower khi đề nói "set up and govern a secure multi-account environment", "least operational overhead", "new accounts must be provisioned with guardrails automatically". Chỉ cần một vài SCP trong organization có sẵn thì dùng thẳng Organizations.</p>

<h3>Chia sẻ tài nguyên: AWS RAM</h3>
<p><b>AWS Resource Access Manager (AWS RAM)</b> chia sẻ tài nguyên cho account khác, cho cả OU hoặc cả organization, không phải tạo bản sao ở từng account. Tài nguyên hay chia sẻ: <b>subnet của VPC</b> (VPC sharing), <b>transit gateway</b>, Route 53 Resolver rule, License Manager configuration, Aurora DB cluster, prefix list.</p>
<ul>
<li>Chia sẻ trong organization (sau khi bật tính năng này) <b>không cần lời mời</b>; chia sẻ cho account ngoài organization thì bên nhận phải chấp nhận lời mời.</li>
<li>AWS RAM không tính thêm phí.</li>
<li>VPC sharing: account mạng sở hữu VPC và subnet; các account ứng dụng tạo EC2, RDS trong subnet được chia sẻ. Mạng tập trung, tài nguyên vẫn tách account.</li>
</ul>

<h3>Tập trung log và danh tính</h3>
<ul>
<li><b>Organization trail</b> của CloudTrail: một trail ghi sự kiện của management account và mọi member account, đẩy về một S3 bucket ở account log. Member account không sửa được trail này.</li>
<li><b>AWS Config aggregator</b>: gom dữ liệu cấu hình và tuân thủ từ nhiều account, nhiều Region.</li>
<li><b>IAM Identity Center</b>: một nơi cấp quyền cho nhân viên vào mọi account (bài 1-2).</li>
<li>Điều kiện <code>aws:PrincipalOrgID</code> trong resource-based policy: chỉ principal thuộc organization của bạn mới truy cập được, không cần liệt kê từng account ID.</li>
</ul>

<h3>Global infrastructure dưới góc nhìn bảo mật</h3>
<ul>
<li>Mỗi <b>Region</b> gồm tối thiểu ba <b>Availability Zone</b> tách biệt vật lý. Dữ liệu ở Region nào nằm yên ở Region đó cho tới khi bạn chủ động sao chép.</li>
<li><b>Data residency</b> (dữ liệu phải ở trong một quốc gia hoặc khu vực): chọn Region phù hợp và dùng SCP chặn Region khác.</li>
<li>IAM, Organizations, CloudFront, Route 53 là dịch vụ <b>global</b>; phần lớn dịch vụ khác là <b>regional</b> nên policy, KMS key, security group, chứng chỉ ACM đều gắn với từng Region.</li>
</ul>
<div class="box example"><b>🍰 Ví dụ: BánhNgon</b>
<p>Minh dùng Control Tower dựng landing zone: OU Security (account Log Archive, Audit), OU Workloads (Prod, Staging), OU Sandbox. SCP ở root chặn mọi Region ngoài Singapore và cấm tắt CloudTrail. OU Sandbox có thêm SCP cấm loại instance lớn. Đội mới cần account thì đặt qua Account Factory, vài phút sau account đã có sẵn guardrail, log và SSO.</p>
</div>

<div class="box exam"><b>🎯 Đề thi hay hỏi</b><ul>
<li>"restrict all accounts to specific Regions / prevent disabling CloudTrail" → <b>SCP</b></li>
<li>"centrally limit permissions, even for account administrators" → <b>SCP</b> (IAM policy không đủ)</li>
<li>"set up multi-account environment with guardrails quickly" → <b>AWS Control Tower</b></li>
<li>"share subnets / transit gateway across accounts" → <b>AWS RAM</b></li>
<li>"single audit trail for all accounts" → <b>organization trail</b> của CloudTrail</li>
<li>"allow access only from accounts in our organization" → Condition <code>aws:PrincipalOrgID</code></li>
<li>"consolidated billing, volume discounts" → <b>AWS Organizations</b></li>
</ul></div>
`,
    summary: [
      "Account là ranh giới cô lập mạnh nhất; tách workload theo account và quản lý bằng AWS Organizations.",
      "SCP đặt trần quyền cho member account (kể cả root user của chúng), không cấp quyền, không áp lên management account và service-linked role.",
      "SCP chỉ có khi organization bật all features; cách dùng phổ biến là deny list bên cạnh FullAWSAccess.",
      "Control Tower dựng landing zone; control preventive (SCP), detective (AWS Config rules), proactive (CloudFormation hooks); Account Factory tạo account chuẩn.",
      "AWS RAM chia sẻ subnet, transit gateway… cho account, OU hoặc cả organization; trong organization không cần lời mời.",
      "Tập trung log bằng organization trail và AWS Config aggregator; dùng aws:PrincipalOrgID để giới hạn truy cập trong organization.",
      "Data residency: chọn Region và dùng SCP với aws:RequestedRegion để chặn Region khác.",
    ],
    terms: [
      ["management account", "account tạo và quản lý organization, trả hóa đơn gộp"],
      ["organizational unit (OU)", "nhóm account trong organization để áp policy chung"],
      ["service control policy (SCP)", "policy đặt quyền tối đa cho member account"],
      ["guardrail", "rào chắn: quy tắc quản trị áp cho nhiều account"],
      ["landing zone", "môi trường nhiều account dựng sẵn theo best practice"],
      ["preventive control", "control chặn trước hành động vi phạm"],
      ["detective control", "control phát hiện tài nguyên không tuân thủ"],
      ["delegated administrator", "member account được giao quản trị một dịch vụ cho cả organization"],
      ["blast radius", "phạm vi ảnh hưởng khi có sự cố"],
      ["data residency", "yêu cầu dữ liệu phải nằm trong một vùng địa lý"],
      ["resource share", "gói chia sẻ tài nguyên trong AWS RAM"],
    ],
  },
  // ───────────────────────── 1-4 ─────────────────────────
  {
    id: "1-4",
    module: 1,
    title: "Bảo mật mạng VPC: subnet, route table, security group, network ACL, NAT",
    mins: 24,
    goals: [
      "Thiết kế VPC nhiều tầng với public subnet và private subnet",
      "Phân biệt security group (stateful) và network ACL (stateless) và biết dùng cái nào cho yêu cầu nào",
      "Chọn đúng đường ra internet cho private subnet: NAT gateway, egress-only internet gateway, VPC endpoint",
      "Quản trị EC2 an toàn không cần mở SSH: Session Manager; giám sát lưu lượng bằng VPC Flow Logs",
    ],
    html: `
<h3>Phân đoạn mạng: public subnet và private subnet</h3>
<p>Một subnet là <b>public</b> khi route table của nó có route <code>0.0.0.0/0</code> trỏ tới <b>internet gateway (IGW)</b>. Không có route đó thì là <b>private</b>. Khác biệt nằm ở <b>route table</b>, không nằm ở tên gọi hay security group.</p>
<div class="flow"><span>Internet</span><span>Public subnet: ALB, NAT gateway</span><span>Private subnet: ứng dụng (EC2, ECS)</span><span>Private subnet: database (RDS)</span></div>
<p>Kiến trúc ba tầng chuẩn: chỉ load balancer nằm ở public subnet; ứng dụng và database nằm ở private subnet, trải trên ít nhất hai Availability Zone. Tài nguyên trong private subnet không có IP public nên internet không thể chủ động kết nối tới.</p>
<div class="box idea"><b>🧠 Hiểu đơn giản</b>
<p>VPC là khu nhà xưởng có hàng rào. Public subnet là khu lễ tân có cổng ra đường lớn (internet gateway). Private subnet là xưởng bên trong, không có cổng ra đường. <b>Security group</b> là bảo vệ đứng ở cửa từng phòng, nhớ mặt người đã vào để cho ra. <b>Network ACL</b> là barie ở đầu mỗi dãy nhà, kiểm tra cả lượt vào lẫn lượt ra theo danh sách đánh số, không nhớ ai cả.</p>
</div>

<h3>Security group và network ACL</h3>
<table>
<tr><th></th><th>Security group</th><th>Network ACL (NACL)</th></tr>
<tr><td>Áp ở mức</td><td>Network interface của tài nguyên (EC2, RDS, ALB…)</td><td>Subnet</td></tr>
<tr><td>Trạng thái</td><td><b>Stateful</b>: lưu lượng trả về tự được phép</td><td><b>Stateless</b>: phải có rule cho cả chiều đi và chiều về</td></tr>
<tr><td>Loại rule</td><td>Chỉ viết được rule cho phép</td><td>Mỗi rule là <b>allow hoặc deny</b></td></tr>
<tr><td>Đánh giá</td><td>Xét tất cả rule</td><td>Theo thứ tự, bắt đầu từ <b>số rule nhỏ nhất</b>, khớp là dừng</td></tr>
<tr><td>Mặc định</td><td>Group mới: không có rule inbound, cho phép mọi outbound</td><td>NACL mặc định cho phép tất cả; NACL tự tạo chặn tất cả cho tới khi thêm rule</td></tr>
<tr><td>Nguồn trong rule</td><td>CIDR, prefix list hoặc <b>security group khác</b></td><td>Chỉ CIDR</td></tr>
</table>
<ul>
<li><b>Tham chiếu security group</b>: rule inbound của SG database ghi nguồn là SG của tầng ứng dụng, cổng 3306. Instance ứng dụng tăng giảm tự do, không phải sửa IP.</li>
<li><b>Chặn một IP hoặc dải IP cụ thể</b>: security group không viết được rule deny, nên dùng <b>NACL</b> (hoặc AWS WAF ở tầng HTTP).</li>
<li>Với NACL nhớ <b>ephemeral port</b>: lượt trả lời đi ra qua dải cổng tạm, phải cho phép ở chiều outbound.</li>
</ul>
<div class="box trap"><b>⚠️ Bẫy hay gặp</b>
<p>"Đã mở cổng 443 inbound trên security group và NACL nhưng client vẫn timeout" → NACL stateless, thiếu rule outbound cho ephemeral port. "Cần chặn ngay một IP đang tấn công" → thêm rule deny trên NACL với số rule nhỏ hơn rule allow; sửa security group không làm được việc này.</p>
</div>

<h3>Đường ra internet cho private subnet</h3>
<table>
<tr><th>Yêu cầu</th><th>Giải pháp</th></tr>
<tr><td>Instance private cần tải bản vá, gọi API bên ngoài (IPv4), nhưng không cho internet kết nối vào</td><td><b>NAT gateway</b>: đặt ở public subnet, có Elastic IP; route <code>0.0.0.0/0</code> của private subnet trỏ tới nó</td></tr>
<tr><td>Như trên nhưng với IPv6</td><td><b>Egress-only internet gateway</b></td></tr>
<tr><td>Chỉ cần tới dịch vụ AWS (S3, DynamoDB, SQS, ECR…)</td><td><b>VPC endpoint</b> (bài 1-5): không đi qua internet, không cần NAT</td></tr>
<tr><td>Tự vận hành, tiết kiệm cho môi trường nhỏ</td><td>NAT instance: bạn tự vá, tự lo dự phòng; hiếm khi là đáp án khi đề cần "managed" hoặc "highly available"</td></tr>
</table>
<p>NAT gateway kiểu zonal được tạo trong <b>một Availability Zone cụ thể</b> và có dự phòng bên trong AZ đó. Để chịu được sự cố AZ, tạo <b>mỗi AZ một NAT gateway</b> và cho private subnet của AZ nào dùng NAT gateway của AZ đó. AWS nay có thêm lựa chọn <b>regional NAT gateway</b>, tự có high availability trên nhiều AZ. NAT gateway cho phép instance kết nối ra ngoài, còn dịch vụ bên ngoài <b>không thể chủ động kết nối vào</b>.</p>

<h3>Quản trị EC2 mà không mở cổng SSH</h3>
<ul>
<li><b>Bastion host</b> (jump box): một EC2 ở public subnet, SG chỉ cho IP công ty vào cổng 22; SG của instance private chỉ cho SG của bastion. Phải tự vá và quản lý key.</li>
<li><b>Session Manager</b> của AWS Systems Manager: truy cập shell qua SSM Agent và IAM, <b>không cần mở cổng inbound, không cần bastion host, không cần quản lý SSH key</b>; phiên làm việc ghi log được vào CloudTrail, S3, CloudWatch Logs. Đây là đáp án khi đề nói "no open inbound ports", "audit all sessions", "least operational overhead".</li>
<li><b>EC2 Instance Connect Endpoint</b>: SSH hoặc RDP tới instance private không cần IP public.</li>
</ul>

<h3>Thấy được lưu lượng: VPC Flow Logs và hơn thế</h3>
<ul>
<li><b>VPC Flow Logs</b> ghi thông tin về lưu lượng IP đi tới và đi từ network interface (nguồn, đích, cổng, ACCEPT hay REJECT), không ghi nội dung gói tin. Bật ở mức VPC, subnet hoặc network interface; gửi tới CloudWatch Logs, Amazon S3 hoặc Amazon Data Firehose.</li>
<li>Cần xem <b>nội dung gói tin</b> để phân tích sâu: <b>Traffic Mirroring</b>.</li>
<li>Kiểm tra "A có tới được B không" theo cấu hình: <b>Reachability Analyzer</b>.</li>
<li>Flow log có REJECT ở chiều vào nhưng security group đã cho phép → nghi NACL.</li>
</ul>

<h3>Kết nối giữa các VPC</h3>
<ul>
<li><b>VPC peering</b>: nối riêng tư hai VPC (khác account, khác Region đều được), CIDR không được trùng. Peering <b>không hỗ trợ transitive</b>: A nối B, B nối C không có nghĩa A tới được C.</li>
<li><b>AWS Transit Gateway</b>: hub trung tâm nối nhiều VPC và mạng on-premises; dùng route table của transit gateway để tách môi trường (prod không thấy dev).</li>
<li><b>AWS PrivateLink</b>: chỉ phơi một dịch vụ cụ thể cho VPC khác, không nối cả hai mạng (bài 1-5).</li>
</ul>
<div class="box example"><b>🍰 Ví dụ: BánhNgon</b>
<p>VPC production của BánhNgon có ba cặp subnet trên ba AZ. ALB ở public subnet nhận HTTPS từ khách. Các task ECS ở private subnet chỉ nhận lưu lượng từ SG của ALB. Aurora ở subnet database chỉ nhận cổng 3306 từ SG của ECS. Kỹ sư cần vào máy thì dùng Session Manager, không có cổng 22 nào mở. Khi một dải IP nước ngoài quét cổng liên tục, Minh thêm rule deny trên NACL của public subnet.</p>
</div>

<div class="box exam"><b>🎯 Đề thi hay hỏi</b><ul>
<li>"block a specific IP address / CIDR" → <b>network ACL</b> deny rule (hoặc AWS WAF IP set với HTTP)</li>
<li>"allow only the application tier to reach the database" → SG của DB tham chiếu <b>SG của tầng ứng dụng</b></li>
<li>"private instances need outbound internet for patches, highly available" → <b>NAT gateway ở mỗi AZ</b></li>
<li>"IPv6 outbound only" → <b>egress-only internet gateway</b></li>
<li>"administer instances without SSH keys or open ports" → <b>Systems Manager Session Manager</b></li>
<li>"capture IP traffic metadata for analysis" → <b>VPC Flow Logs</b></li>
<li>"database must not be reachable from the internet" → <b>private subnet</b>, không có IP public</li>
</ul></div>
`,
    summary: [
      "Subnet public hay private do route table quyết định: có route tới internet gateway là public.",
      "Security group: stateful, chỉ có rule cho phép, tham chiếu được security group khác.",
      "Network ACL: stateless, có allow và deny, xét theo số rule từ nhỏ đến lớn; dùng để chặn IP cụ thể.",
      "NAT gateway cho private subnet đi ra internet (IPv4); high availability thì mỗi AZ một NAT gateway hoặc dùng regional NAT gateway.",
      "Chỉ cần tới dịch vụ AWS thì dùng VPC endpoint thay cho NAT.",
      "Session Manager: không mở cổng inbound, không bastion, không SSH key, có log phiên.",
      "VPC Flow Logs ghi metadata lưu lượng IP tới CloudWatch Logs, S3 hoặc Data Firehose; VPC peering không transitive.",
    ],
    terms: [
      ["public subnet", "subnet có route tới internet gateway"],
      ["private subnet", "subnet không có route trực tiếp ra internet"],
      ["stateful", "nhớ kết nối: lưu lượng trả về tự được phép"],
      ["stateless", "không nhớ kết nối: phải có rule cho cả hai chiều"],
      ["network segmentation", "phân đoạn mạng thành các tầng tách biệt"],
      ["NAT gateway", "cổng NAT managed cho private subnet đi ra internet"],
      ["egress-only internet gateway", "cổng chỉ cho IPv6 đi ra, không cho đi vào"],
      ["bastion host", "máy trung gian ở public subnet để SSH vào máy private"],
      ["ephemeral ports", "dải cổng tạm mà client dùng để nhận phản hồi"],
      ["transitive peering", "đi xuyên qua một VPC trung gian (peering không hỗ trợ)"],
      ["VPC Flow Logs", "log metadata lưu lượng IP của network interface"],
    ],
  },
  // ───────────────────────── 1-5 ─────────────────────────
  {
    id: "1-5",
    module: 1,
    title: "Service endpoint, AWS PrivateLink và kết nối an toàn với bên ngoài (VPN, Direct Connect)",
    mins: 20,
    goals: [
      "Phân biệt gateway endpoint và interface endpoint, viết được endpoint policy và bucket policy đi kèm",
      "Dùng AWS PrivateLink để phơi một dịch vụ cho VPC khác mà không nối mạng",
      "Chọn giữa Site-to-Site VPN, Client VPN và Direct Connect theo yêu cầu bảo mật",
      "Biết cách mã hóa lưu lượng trên Direct Connect",
    ],
    html: `
<h3>AWS service endpoint là gì</h3>
<p>Mỗi dịch vụ AWS có <b>endpoint</b>: địa chỉ mà SDK và CLI gọi tới, ví dụ <code>s3.ap-southeast-1.amazonaws.com</code>. Mặc định đó là endpoint <b>public</b>: một EC2 trong private subnet muốn gọi S3 phải đi qua NAT gateway ra internet. <b>VPC endpoint</b> tạo đường đi riêng từ VPC tới dịch vụ, lưu lượng ở lại trong mạng AWS.</p>
<div class="box idea"><b>🧠 Hiểu đơn giản</b>
<p>Không có VPC endpoint: nhân viên trong xưởng muốn sang kho S3 của cùng công ty phải đi vòng ra đường lớn. Có VPC endpoint: mở một cửa nội bộ từ xưởng sang thẳng kho.</p>
</div>

<h3>Gateway endpoint và interface endpoint</h3>
<table>
<tr><th></th><th>Gateway endpoint</th><th>Interface endpoint (AWS PrivateLink)</th></tr>
<tr><td>Dịch vụ</td><td>Chỉ <b>Amazon S3</b> và <b>DynamoDB</b></td><td>Hầu hết dịch vụ AWS (SQS, SNS, KMS, Secrets Manager, ECR, Systems Manager, cả S3…), dịch vụ của đối tác và của chính bạn</td></tr>
<tr><td>Cơ chế</td><td>Thêm route vào route table (đích là prefix list của dịch vụ); không dùng PrivateLink</td><td>Một network interface có IP private trong subnet của bạn, gắn security group</td></tr>
<tr><td>Chi phí</td><td><b>Không tính thêm phí</b></td><td>Tính phí theo giờ và theo dữ liệu</td></tr>
<tr><td>Truy cập từ on-premises (qua VPN, Direct Connect) hoặc VPC khác</td><td>Không</td><td>Có</td></tr>
</table>
<p>Quy tắc chọn: S3 hoặc DynamoDB từ trong VPC, cần tiết kiệm → <b>gateway endpoint</b>. Dịch vụ khác, hoặc S3 gọi từ on-premises qua kết nối riêng → <b>interface endpoint</b>.</p>

<h3>Siết quyền quanh endpoint</h3>
<ul>
<li><b>Endpoint policy</b>: policy gắn vào endpoint, giới hạn những gì đi qua được (ví dụ chỉ cho tới bucket của công ty, chặn đẩy dữ liệu ra bucket lạ).</li>
<li><b>Bucket policy với <code>aws:SourceVpce</code></b>: Deny mọi request không đi qua VPC endpoint chỉ định. Đây là cách "bucket chỉ truy cập được từ VPC".</li>
<li>Security group của interface endpoint: chỉ cho cổng 443 từ các subnet cần dùng.</li>
</ul>
<div class="box trap"><b>⚠️ Bẫy hay gặp</b>
<p>Request đi qua gateway endpoint mang IP private, nên bucket policy lọc theo <code>aws:SourceIp</code> (IP public) không còn đúng; hãy dùng <code>aws:SourceVpce</code> hoặc <code>aws:SourceVpc</code>. Và VPC endpoint không thay cho IAM: principal vẫn cần quyền.</p>
</div>

<h3>AWS PrivateLink: phơi một dịch vụ, không nối cả mạng</h3>
<p>Nhà cung cấp đặt dịch vụ sau <b>Network Load Balancer</b> và tạo <b>endpoint service</b>. Bên dùng tạo interface endpoint trong VPC của họ. Lưu lượng đi một chiều từ bên dùng tới dịch vụ, ở lại trong mạng AWS, không đi qua internet công cộng, <b>CIDR hai bên trùng nhau cũng không sao</b>.</p>
<table>
<tr><th>Yêu cầu</th><th>Chọn</th></tr>
<tr><td>Hai VPC cần nói chuyện đầy đủ hai chiều</td><td>VPC peering</td></tr>
<tr><td>Nhiều VPC và on-premises, định tuyến tập trung</td><td>Transit Gateway</td></tr>
<tr><td>Chỉ cho khách hàng hoặc VPC khác gọi <b>một ứng dụng</b>, không lộ phần còn lại của mạng</td><td><b>AWS PrivateLink</b></td></tr>
</table>

<h3>Kết nối từ on-premises: VPN</h3>
<ul>
<li><b>AWS Site-to-Site VPN</b>: đường hầm IPsec qua internet giữa <b>customer gateway</b> (thiết bị phía bạn) và <b>virtual private gateway</b> hoặc transit gateway phía AWS. Mỗi kết nối có <b>hai tunnel</b> để dự phòng. Dựng nhanh, mã hóa sẵn, nhưng chất lượng phụ thuộc internet.</li>
<li><b>AWS Client VPN</b>: dịch vụ VPN managed cho <b>từng người dùng</b> (laptop của nhân viên làm việc từ xa), dùng client dựa trên OpenVPN, xác thực qua Active Directory, SAML hoặc chứng chỉ.</li>
</ul>

<h3>Kết nối từ on-premises: AWS Direct Connect</h3>
<p><b>Direct Connect</b> là đường truyền vật lý riêng từ data center tới AWS: băng thông ổn định, không đi qua internet. Nhưng nhớ hai điều cho bài thi:</p>
<ul>
<li>Direct Connect <b>không mã hóa lưu lượng theo mặc định</b>. Đường riêng không có nghĩa là đã mã hóa.</li>
<li>Thiết lập một kết nối mới mất nhiều thời gian (làm việc với nhà mạng), nên khi đề nói "cần ngay" thì VPN mới là đáp án.</li>
</ul>
<table>
<tr><th>Yêu cầu</th><th>Giải pháp</th></tr>
<tr><td>Mã hóa trên đường riêng, băng thông ổn định</td><td><b>Site-to-Site VPN chạy trên Direct Connect</b> (IPsec)</td></tr>
<tr><td>Mã hóa lớp 2 trên kết nối dedicated tốc độ cao</td><td><b>MACsec</b> (kết nối dedicated 10 Gbps, 100 Gbps, 400 Gbps tại một số điểm)</td></tr>
<tr><td>Dự phòng giá rẻ cho Direct Connect</td><td>Site-to-Site VPN qua internet làm đường backup</td></tr>
<tr><td>Kết nối riêng, mã hóa, cần trong vài ngày</td><td>Site-to-Site VPN</td></tr>
</table>

<h3>Kiểm soát lưu lượng tập trung: AWS Network Firewall</h3>
<p>Security group và NACL chỉ lọc theo IP, cổng, giao thức. <b>AWS Network Firewall</b> là firewall managed, stateful, kèm phát hiện và ngăn chặn xâm nhập (IDS/IPS) cho VPC: hỗ trợ rule tương thích Suricata và <b>lọc theo tên miền</b> (ví dụ chỉ cho ra các domain trong allow list). Thường đặt trong một <b>inspection VPC</b> sau transit gateway để mọi lưu lượng ra vào đều đi qua.</p>
<div class="box example"><b>🍰 Ví dụ: BánhNgon</b>
<p>Các task ECS của BánhNgon trong private subnet đọc ảnh bánh từ S3 và lấy secret từ Secrets Manager. Minh tạo gateway endpoint cho S3 (miễn phí) và interface endpoint cho Secrets Manager, ECR, CloudWatch Logs; bucket policy Deny mọi request không qua endpoint đó. Kho hàng ở Bình Dương nối về AWS bằng Direct Connect, trên đó chạy Site-to-Site VPN vì dữ liệu đơn hàng phải mã hóa khi truyền; một VPN qua internet làm đường dự phòng.</p>
</div>

<div class="box exam"><b>🎯 Đề thi hay hỏi</b><ul>
<li>"access S3 / DynamoDB privately from a VPC, most cost-effective" → <b>gateway endpoint</b></li>
<li>"private access to SQS, KMS, Secrets Manager… without internet" → <b>interface endpoint</b></li>
<li>"bucket accessible only from a specific VPC" → bucket policy với <code>aws:SourceVpce</code></li>
<li>"expose a service to other VPCs / customers, overlapping CIDRs" → <b>AWS PrivateLink</b> + NLB</li>
<li>"encrypt traffic over Direct Connect" → <b>VPN over Direct Connect</b> hoặc <b>MACsec</b></li>
<li>"remote employees connect securely to VPC" → <b>AWS Client VPN</b></li>
<li>"filter outbound traffic by domain name / IPS" → <b>AWS Network Firewall</b></li>
</ul></div>
`,
    summary: [
      "VPC endpoint cho VPC gọi dịch vụ AWS mà không ra internet, không cần NAT gateway.",
      "Gateway endpoint: chỉ S3 và DynamoDB, dùng route table, không tính thêm phí.",
      "Interface endpoint (PrivateLink): network interface có IP private, gắn security group, dùng được từ on-premises.",
      "Giới hạn bucket theo VPC bằng aws:SourceVpce; giới hạn đích qua endpoint bằng endpoint policy.",
      "PrivateLink phơi một dịch vụ sau NLB cho VPC khác, không nối mạng, CIDR trùng vẫn dùng được.",
      "Site-to-Site VPN: IPsec qua internet, hai tunnel mỗi kết nối; Client VPN cho người dùng từ xa.",
      "Direct Connect không mã hóa mặc định: thêm VPN trên Direct Connect hoặc MACsec.",
    ],
    terms: [
      ["service endpoint", "địa chỉ để gọi API của một dịch vụ AWS"],
      ["gateway endpoint", "VPC endpoint dùng route table, cho S3 và DynamoDB"],
      ["interface endpoint", "VPC endpoint là network interface có IP private (PrivateLink)"],
      ["endpoint policy", "policy gắn vào VPC endpoint để giới hạn truy cập qua nó"],
      ["endpoint service", "dịch vụ của bạn phơi qua PrivateLink, đứng sau NLB"],
      ["customer gateway", "thiết bị hoặc cấu hình VPN phía on-premises"],
      ["virtual private gateway", "đầu VPN phía AWS gắn vào một VPC"],
      ["encryption in transit", "mã hóa dữ liệu khi truyền"],
      ["MACsec", "chuẩn mã hóa lớp 2 dùng trên Direct Connect dedicated"],
      ["inspection VPC", "VPC trung tâm đặt firewall để kiểm tra lưu lượng"],
    ],
  },
  // ───────────────────────── 1-6 ─────────────────────────
  {
    id: "1-6",
    module: 1,
    title: "Chống tấn công từ bên ngoài: AWS Shield, AWS WAF, CloudFront, Firewall Manager",
    mins: 20,
    goals: [
      "Nhận diện các threat vector bên ngoài: DDoS, SQL injection, XSS, bot, và tầng mạng mà chúng nhắm tới",
      "Chọn đúng giữa Shield Standard, Shield Advanced, AWS WAF và Network Firewall",
      "Dùng CloudFront để bảo vệ origin: OAC, signed URL và signed cookie, geo restriction",
      "Quản lý rule tập trung cho nhiều account bằng AWS Firewall Manager",
    ],
    html: `
<h3>Threat vector và tầng bị tấn công</h3>
<table>
<tr><th>Tấn công</th><th>Tầng</th><th>Phòng thủ chính trên AWS</th></tr>
<tr><td>DDoS volumetric (SYN flood, UDP reflection)</td><td>Layer 3 và 4</td><td><b>AWS Shield</b>, CloudFront, Route 53, Global Accelerator, Elastic Load Balancing</td></tr>
<tr><td>HTTP flood, bot cào dữ liệu</td><td>Layer 7</td><td><b>AWS WAF</b> rate-based rule, Bot Control; Shield Advanced</td></tr>
<tr><td>SQL injection, cross-site scripting (XSS)</td><td>Layer 7</td><td><b>AWS WAF</b> managed rules</td></tr>
<tr><td>Truy cập từ quốc gia không được phép</td><td>Layer 7</td><td>CloudFront geo restriction hoặc WAF geo match</td></tr>
<tr><td>Malware gọi về máy chủ điều khiển, lưu lượng ra domain lạ</td><td>Layer 3 đến 7</td><td><b>AWS Network Firewall</b>, GuardDuty phát hiện</td></tr>
</table>
<div class="box idea"><b>🧠 Hiểu đơn giản</b>
<p>Shield là đê chắn lũ: chống lượng nước khổng lồ ập vào. WAF là nhân viên soát vé: đọc từng yêu cầu HTTP và từ chối cái có nội dung xấu. Một bên lo <b>số lượng</b>, một bên lo <b>nội dung</b>.</p>
</div>

<h3>AWS Shield</h3>
<table>
<tr><th></th><th>Shield Standard</th><th>Shield Advanced</th></tr>
<tr><td>Chi phí</td><td>Tự động cho mọi khách hàng AWS, <b>không tính thêm phí</b></td><td>Trả phí theo thuê bao</td></tr>
<tr><td>Bảo vệ</td><td>Các kiểu DDoS phổ biến ở tầng mạng và tầng transport</td><td>Phát hiện và giảm thiểu mở rộng cho tài nguyên bạn đăng ký: CloudFront distribution, Route 53 hosted zone, Global Accelerator, Application Load Balancer, Classic Load Balancer, Elastic IP (EC2, Network Load Balancer)</td></tr>
<tr><td>Thêm</td><td></td><td>Hỗ trợ từ đội chuyên trách DDoS của AWS, bảo vệ chi phí khi bị tấn công làm tăng tài nguyên, báo cáo chi tiết</td></tr>
</table>
<p>Trong đề: "sophisticated / large-scale DDoS", "access to DDoS experts", "protection against scaling charges during an attack" → Shield Advanced. Shield Advanced không tự bảo vệ mọi thứ: bạn phải thêm từng tài nguyên vào diện bảo vệ.</p>

<h3>AWS WAF</h3>
<p><b>AWS WAF</b> là web application firewall, lọc request HTTP(S) bằng <b>web ACL</b> gồm các rule. WAF gắn được vào: <b>CloudFront distribution, Application Load Balancer, Amazon API Gateway REST API, AWS AppSync GraphQL API, Amazon Cognito user pool</b>, App Runner, Verified Access, Amplify. WAF <b>không gắn trực tiếp vào Network Load Balancer hay EC2</b>.</p>
<ul>
<li><b>Managed rule groups</b>: bộ rule dựng sẵn của AWS và đối tác (SQL injection, XSS, IP có tiếng xấu, lỗ hổng phổ biến). Ít công vận hành nhất.</li>
<li><b>Rate-based rule</b>: đếm request và giới hạn khi một nguồn gửi quá nhanh. Dùng chống HTTP flood, brute force đăng nhập.</li>
<li><b>IP set, geo match</b>: cho phép hoặc chặn theo IP, theo quốc gia.</li>
<li>Hành động: Allow, Block, Count (chạy thử rule trước khi chặn thật), CAPTCHA, Challenge.</li>
</ul>
<div class="box trap"><b>⚠️ Bẫy hay gặp</b>
<p>Ứng dụng đứng sau <b>Network Load Balancer</b> cần WAF? Không gắn trực tiếp được. Phương án: đặt CloudFront hoặc ALB phía trước rồi gắn WAF vào đó. Và WAF không chống được DDoS tầng 3, 4; Shield không lọc được SQL injection.</p>
</div>

<h3>Amazon CloudFront làm lớp chắn phía trước</h3>
<ul>
<li>CloudFront nhận lưu lượng tại edge, hấp thụ tấn công xa origin, tích hợp sẵn Shield Standard và gắn được WAF.</li>
<li><b>Origin access control (OAC)</b>: S3 bucket để private, bucket policy chỉ cho CloudFront distribution đọc. Người dùng không thể vào thẳng S3. OAC là cách AWS khuyến nghị, thay cho origin access identity (OAI) cũ; OAC hỗ trợ cả object mã hóa SSE-KMS.</li>
<li>Origin là ALB: giới hạn security group của ALB theo <b>managed prefix list của CloudFront</b> và kiểm tra một custom header bí mật, để không ai đi vòng qua CloudFront.</li>
<li><b>Signed URL</b>: hạn chế truy cập <b>từng file</b> (ví dụ một file cài đặt). <b>Signed cookie</b>: cấp quyền cho <b>nhiều file</b> (ví dụ toàn bộ video HLS) mà không đổi URL.</li>
<li><b>Geo restriction</b> (geo blocking): chặn người dùng ở một số quốc gia, áp cho cả distribution.</li>
<li><b>Field-level encryption</b>: mã hóa riêng một số trường nhạy cảm (số thẻ) ngay tại edge, chỉ dịch vụ có khóa riêng mới giải mã được.</li>
<li>Viewer protocol policy "Redirect HTTP to HTTPS" để ép mã hóa khi truyền.</li>
</ul>

<h3>AWS Firewall Manager</h3>
<p>Khi có hàng chục account, cấu hình WAF từng nơi là không khả thi. <b>AWS Firewall Manager</b> quản lý tập trung policy cho <b>AWS WAF, Shield Advanced, security group, Network Firewall, Route 53 Resolver DNS Firewall</b> trên toàn organization và <b>tự áp cho tài nguyên mới</b>. Điều kiện: account thuộc <b>AWS Organizations</b>, có account quản trị Firewall Manager, và bật <b>AWS Config</b>.</p>

<h3>Ghép lại: kiến trúc chống DDoS chuẩn</h3>
<div class="flow"><span>Route 53</span><span>CloudFront + WAF + Shield</span><span>ALB (public subnet)</span><span>Auto Scaling ở private subnet</span><span>Database private</span></div>
<ul>
<li>Giảm bề mặt tấn công: chỉ CloudFront và ALB lộ ra internet.</li>
<li>Co giãn để hấp thụ: Auto Scaling, dịch vụ edge.</li>
<li>Lọc ở edge: WAF trên CloudFront chặn request xấu trước khi tới origin.</li>
</ul>
<div class="box example"><b>🍰 Ví dụ: BánhNgon</b>
<p>Dịp Trung thu, trang đặt bánh của BánhNgon bị một mạng bot gửi hàng chục nghìn request đăng nhập mỗi phút. Minh gắn web ACL vào CloudFront: managed rules chống SQL injection, một rate-based rule cho đường dẫn /login, và geo match chỉ cho Việt Nam. Ảnh bánh nằm trong S3 private sau OAC. Vì doanh thu mùa lễ rất lớn, công ty đăng ký Shield Advanced cho CloudFront và ALB, và dùng Firewall Manager để mọi ALB mới ở các account đều tự có web ACL chuẩn.</p>
</div>

<div class="box exam"><b>🎯 Đề thi hay hỏi</b><ul>
<li>"SQL injection / cross-site scripting" → <b>AWS WAF</b></li>
<li>"block IPs that send too many requests" → WAF <b>rate-based rule</b></li>
<li>"DDoS protection with 24/7 expert support and cost protection" → <b>Shield Advanced</b></li>
<li>"users must not bypass CloudFront to reach S3" → <b>OAC</b> + bucket policy</li>
<li>"paid content, many files, URLs unchanged" → <b>signed cookies</b>; "one file" → <b>signed URL</b></li>
<li>"block access from specific countries" → CloudFront <b>geo restriction</b> hoặc WAF geo match</li>
<li>"apply WAF rules across all accounts automatically" → <b>AWS Firewall Manager</b></li>
</ul></div>
`,
    summary: [
      "DDoS tầng 3, 4 → Shield; tấn công nội dung HTTP (SQL injection, XSS, HTTP flood) → AWS WAF.",
      "Shield Standard tự động và không tính thêm phí; Shield Advanced trả phí, bảo vệ mở rộng cho tài nguyên được đăng ký.",
      "WAF gắn vào CloudFront, ALB, API Gateway REST API, AppSync, Cognito user pool; không gắn trực tiếp vào NLB.",
      "Rate-based rule giới hạn nguồn gửi request quá nhanh; managed rule groups giảm công vận hành.",
      "CloudFront + OAC giữ S3 private; signed URL cho từng file, signed cookie cho nhiều file.",
      "Firewall Manager áp policy WAF, Shield Advanced, security group, Network Firewall cho cả organization; cần Organizations và AWS Config.",
    ],
    terms: [
      ["DDoS", "tấn công từ chối dịch vụ phân tán"],
      ["SQL injection", "chèn câu lệnh SQL độc hại qua dữ liệu đầu vào"],
      ["cross-site scripting (XSS)", "chèn script độc hại vào trang web"],
      ["web ACL", "tập rule của AWS WAF gắn vào một tài nguyên"],
      ["rate-based rule", "rule giới hạn theo tốc độ request"],
      ["managed rule group", "bộ rule WAF dựng sẵn do AWS hoặc đối tác duy trì"],
      ["origin access control (OAC)", "cơ chế để chỉ CloudFront đọc được S3 origin"],
      ["signed URL", "URL có chữ ký, giới hạn thời gian truy cập một file"],
      ["geo restriction", "chặn truy cập theo quốc gia"],
      ["attack surface", "bề mặt tấn công: những gì lộ ra cho kẻ tấn công"],
    ],
  },
  // ───────────────────────── 1-7 ─────────────────────────
  {
    id: "1-7",
    module: 1,
    title: "Bảo mật ứng dụng: Amazon Cognito, Secrets Manager, Parameter Store, xác thực API",
    mins: 22,
    goals: [
      "Phân biệt Cognito user pool và identity pool và ghép chúng vào kiến trúc web, mobile",
      "Chọn giữa AWS Secrets Manager và Parameter Store cho credential và cấu hình",
      "Loại bỏ credential cứng trong code: IAM role cho compute, IAM database authentication",
      "Chọn cơ chế kiểm soát truy cập cho Amazon API Gateway và Application Load Balancer",
    ],
    html: `
<h3>Hai bài toán danh tính khác nhau</h3>
<p>Bài 1-2 nói về <b>nhân viên</b> truy cập AWS. Bài này nói về <b>người dùng cuối</b> của ứng dụng (khách đặt bánh) và về <b>chính ứng dụng</b> khi nó cần mật khẩu database hay API key. Hai nguyên tắc xuyên suốt: không tạo IAM user cho khách hàng, và không để secret trong code.</p>

<h3>Amazon Cognito: user pool và identity pool</h3>
<table>
<tr><th></th><th>User pool</th><th>Identity pool</th></tr>
<tr><td>Là gì</td><td>Thư mục người dùng: đăng ký, đăng nhập, MFA, đặt lại mật khẩu</td><td>Đổi một token đáng tin lấy <b>credential AWS tạm thời</b></td></tr>
<tr><td>Trả về</td><td>Token JWT (ID token, access token)</td><td>Credential tạm thời, quyền hạn chế, gắn với IAM role</td></tr>
<tr><td>Trả lời câu hỏi</td><td>"Bạn là ai?" (authentication)</td><td>"Bạn được gọi dịch vụ AWS nào?" (authorization tới AWS)</td></tr>
<tr><td>Nguồn danh tính</td><td>Đăng nhập trực tiếp, mạng xã hội (Google, Apple…), IdP SAML và OIDC của doanh nghiệp</td><td>User pool, mạng xã hội, SAML, OIDC; hỗ trợ cả khách chưa đăng nhập (guest)</td></tr>
</table>
<div class="flow"><span>Người dùng đăng nhập</span><span>User pool trả JWT</span><span>API Gateway / ALB kiểm tra JWT</span></div>
<div class="flow"><span>App có JWT</span><span>Identity pool đổi lấy credential tạm thời</span><span>App gọi thẳng S3 / DynamoDB</span></div>
<div class="box idea"><b>🧠 Hiểu đơn giản</b>
<p>User pool là quầy làm thẻ thành viên. Identity pool là quầy đổi thẻ thành viên lấy chìa khóa tủ đồ dùng tạm (credential AWS). Chỉ cần biết khách là ai để gọi API của bạn → user pool là đủ. Cần cho app trên điện thoại upload thẳng lên S3 → thêm identity pool.</p>
</div>

<h3>Kiểm soát truy cập cho API và load balancer</h3>
<table>
<tr><th>Cơ chế của API Gateway</th><th>Dùng khi</th></tr>
<tr><td><b>Cognito user pool authorizer</b></td><td>Người dùng đăng nhập qua Cognito; ít code nhất</td></tr>
<tr><td><b>Lambda authorizer</b></td><td>Logic xác thực riêng, token của bên thứ ba, kiểm tra header tùy ý</td></tr>
<tr><td><b>IAM authorization</b> (SigV4)</td><td>Bên gọi là workload hoặc người dùng có credential AWS; cross-account giữa các dịch vụ nội bộ</td></tr>
<tr><td><b>Resource policy</b></td><td>Giới hạn theo account, dải IP, VPC endpoint (API private)</td></tr>
<tr><td><b>Usage plan + API key</b></td><td>Đo đếm và giới hạn tốc độ theo khách hàng; <b>không phải cơ chế xác thực</b></td></tr>
</table>
<p><b>Application Load Balancer</b> cũng tự xác thực người dùng được trên listener HTTPS: qua Cognito user pool hoặc bất kỳ IdP tuân thủ OIDC nào. Ứng dụng phía sau không phải viết code đăng nhập.</p>

<h3>Secret của ứng dụng: Secrets Manager và Parameter Store</h3>
<table>
<tr><th></th><th>AWS Secrets Manager</th><th>Parameter Store (AWS Systems Manager)</th></tr>
<tr><td>Thiết kế cho</td><td>Secret: mật khẩu database, API key, OAuth token</td><td>Dữ liệu cấu hình dạng tham số, tổ chức theo phân cấp; có kiểu SecureString mã hóa bằng KMS</td></tr>
<tr><td><b>Tự động rotation</b></td><td><b>Có</b>: theo lịch, managed rotation hoặc bằng Lambda function</td><td>Không có sẵn</td></tr>
<tr><td>Nhân bản sang Region khác</td><td>Có (multi-Region secret)</td><td>Không có sẵn</td></tr>
<tr><td>Chia sẻ cross-account</td><td>Qua resource-based policy của secret</td><td>Hạn chế hơn</td></tr>
<tr><td>Chi phí</td><td>Tính phí theo secret và lượt gọi API</td><td>Standard parameter không tính thêm phí</td></tr>
</table>
<p>Quy tắc: cần <b>rotation tự động</b> (nhất là credential của RDS, Aurora, Redshift, DocumentDB) → Secrets Manager. Chỉ cần lưu cấu hình và vài giá trị mã hóa với chi phí thấp nhất → Parameter Store. Cả hai đều mã hóa bằng AWS KMS và kiểm soát truy cập bằng IAM.</p>
<div class="box trap"><b>⚠️ Bẫy hay gặp</b>
<p>Lưu mật khẩu database trong biến môi trường của Lambda, trong user data của EC2, trong AMI hay trong file trên S3 đều không đạt yêu cầu "securely store and rotate". Biến môi trường mã hóa bằng KMS vẫn không tự rotation.</p>
</div>

<h3>Tốt hơn cả secret: không cần secret</h3>
<ul>
<li><b>IAM role cho compute</b>: instance profile (EC2), task role (ECS), execution role (Lambda), IAM roles for service accounts hoặc Pod Identity (EKS). Credential là tạm thời và AWS tự xoay vòng; không có access key nào nằm trong code.</li>
<li><b>IAM database authentication</b> cho RDS và Aurora (MariaDB, MySQL, PostgreSQL): ứng dụng dùng role để xin <b>token xác thực có thời hạn 15 phút</b> thay cho mật khẩu; không phải lưu credential người dùng trong database.</li>
<li><b>RDS Proxy</b>: gom kết nối (hữu ích với Lambda), lấy credential từ Secrets Manager và có thể bắt buộc IAM authentication.</li>
<li><b>IMDSv2</b>: dịch vụ metadata của EC2 phiên bản 2 dùng request theo phiên (có token), giảm rủi ro kẻ tấn công lợi dụng lỗ hổng SSRF để lấy credential của role. Nên bắt buộc IMDSv2.</li>
</ul>

<h3>Cấu hình ứng dụng an toàn</h3>
<ul>
<li>Tách cấu hình khỏi code: Parameter Store hoặc AWS AppConfig; tham chiếu secret từ task definition của ECS hay từ template CloudFormation thay vì ghi giá trị.</li>
<li>Giới hạn ai đọc được secret bằng IAM policy và resource policy của secret; mã hóa bằng customer managed key nếu cần kiểm soát riêng và chia sẻ cross-account.</li>
<li>Gọi Secrets Manager từ private subnet qua interface endpoint để không đi ra internet.</li>
<li>Mọi lần đọc secret đều có trong CloudTrail để kiểm toán.</li>
</ul>
<div class="box example"><b>🍰 Ví dụ: BánhNgon</b>
<p>App mobile BánhNgon cho khách đăng nhập bằng số điện thoại hoặc Google qua Cognito user pool. API Gateway dùng Cognito authorizer kiểm tra JWT. Khi khách upload ảnh bánh sinh nhật mong muốn, app đổi JWT lấy credential tạm thời từ identity pool, role chỉ cho ghi vào prefix riêng của khách trên S3.</p>
<p>Phía backend, mật khẩu Aurora nằm trong Secrets Manager và tự rotation. Task ECS đọc secret bằng task role. Không còn file .env nào chứa mật khẩu.</p>
</div>

<div class="box exam"><b>🎯 Đề thi hay hỏi</b><ul>
<li>"sign-up and sign-in for web/mobile users, social login" → <b>Cognito user pool</b></li>
<li>"mobile users need temporary AWS credentials to access S3/DynamoDB directly" → <b>Cognito identity pool</b></li>
<li>"store database credentials and rotate automatically" → <b>AWS Secrets Manager</b></li>
<li>"store configuration values, lowest cost, no rotation" → <b>Parameter Store</b></li>
<li>"no passwords for RDS MySQL/PostgreSQL connections" → <b>IAM database authentication</b></li>
<li>"custom token validation for API" → <b>Lambda authorizer</b></li>
<li>"authenticate users at the load balancer with corporate OIDC IdP" → <b>ALB authentication</b></li>
</ul></div>
`,
    summary: [
      "User pool xác thực người dùng và trả JWT; identity pool đổi token lấy credential AWS tạm thời.",
      "API Gateway: Cognito authorizer (ít code), Lambda authorizer (logic riêng), IAM (bên gọi có credential AWS), resource policy (giới hạn nguồn).",
      "ALB xác thực được người dùng qua Cognito hoặc IdP OIDC trên listener HTTPS.",
      "Secrets Manager có rotation tự động và nhân bản đa Region; Parameter Store dành cho cấu hình, standard parameter không tính thêm phí.",
      "Ưu tiên IAM role cho EC2, ECS, Lambda, EKS: không có access key trong code.",
      "IAM database authentication dùng token có thời hạn 15 phút cho MariaDB, MySQL, PostgreSQL trên RDS.",
      "Bắt buộc IMDSv2 để bảo vệ credential của instance role.",
    ],
    terms: [
      ["user pool", "thư mục người dùng của Cognito, lo đăng ký và đăng nhập"],
      ["identity pool", "thành phần Cognito cấp credential AWS tạm thời"],
      ["authentication", "xác thực: bạn là ai"],
      ["authorization", "phân quyền: bạn được làm gì"],
      ["JSON Web Token (JWT)", "token chứa thông tin người dùng, có chữ ký"],
      ["Lambda authorizer", "Lambda function quyết định cho phép gọi API hay không"],
      ["secret rotation", "xoay vòng secret: thay giá trị mới theo lịch"],
      ["hard-coded credentials", "credential ghi cứng trong mã nguồn"],
      ["SecureString", "kiểu tham số Parameter Store được mã hóa bằng KMS"],
      ["task role", "IAM role cấp quyền cho container trong ECS task"],
    ],
  },
  // ───────────────────────── 1-8 ─────────────────────────
  {
    id: "1-8",
    module: 1,
    title: "Dịch vụ phát hiện, kiểm toán và tuân thủ: GuardDuty, Macie, Inspector, CloudTrail, Config",
    mins: 20,
    goals: [
      "Ghép đúng dịch vụ bảo mật với use case: phát hiện mối đe dọa, dữ liệu nhạy cảm, lỗ hổng, điều tra",
      "Phân biệt CloudTrail (ai làm gì) và AWS Config (cấu hình thay đổi ra sao)",
      "Tổng hợp finding và tự động khắc phục bằng Security Hub, EventBridge, Systems Manager",
      "Dùng AWS Artifact, Config conformance pack, Audit Manager để đáp ứng yêu cầu compliance",
    ],
    html: `
<h3>Bản đồ nhanh: câu hỏi nào, dịch vụ nào</h3>
<table>
<tr><th>Câu hỏi cần trả lời</th><th>Dịch vụ</th></tr>
<tr><td>Có hành vi đáng ngờ, có tài nguyên bị xâm nhập không?</td><td><b>Amazon GuardDuty</b></td></tr>
<tr><td>Bucket S3 nào chứa dữ liệu nhạy cảm (PII, số thẻ)?</td><td><b>Amazon Macie</b></td></tr>
<tr><td>EC2, image container, Lambda nào có lỗ hổng phần mềm (CVE)?</td><td><b>Amazon Inspector</b></td></tr>
<tr><td>Nguyên nhân gốc của một finding là gì, liên quan tới những gì?</td><td><b>Amazon Detective</b></td></tr>
<tr><td>Tình trạng bảo mật tổng thể, mọi finding ở một nơi?</td><td><b>AWS Security Hub</b></td></tr>
<tr><td>Ai đã gọi API nào, lúc nào, từ đâu?</td><td><b>AWS CloudTrail</b></td></tr>
<tr><td>Cấu hình tài nguyên đã đổi thế nào, có đúng quy định không?</td><td><b>AWS Config</b></td></tr>
<tr><td>Cần báo cáo SOC, chứng nhận ISO, PCI của AWS?</td><td><b>AWS Artifact</b></td></tr>
</table>
<div class="box idea"><b>🧠 Hiểu đơn giản</b>
<p>GuardDuty là camera có AI báo động khi thấy kẻ lạ. Macie là người rà kho tìm giấy tờ mật để quên. Inspector là thợ kiểm tra ổ khóa cửa nào đã lỗi thời. Detective là thám tử dựng lại vụ việc. Security Hub là phòng điều hành gom mọi báo động. CloudTrail là sổ ghi ai ra vào. Config là ảnh chụp cách bài trí từng phòng theo thời gian.</p>
</div>

<h3>Amazon GuardDuty</h3>
<p>Dịch vụ <b>phát hiện mối đe dọa</b>, liên tục phân tích các nguồn dữ liệu nền: <b>CloudTrail management events, VPC flow logs và DNS logs</b>. Bật bằng một thao tác, không cần cài agent, không cần tự bật flow log. Các gói bảo vệ tùy chọn mở rộng sang S3, EKS, RDS, Lambda và quét malware.</p>
<ul>
<li>Finding điển hình: EC2 đào tiền mã hóa, instance liên lạc với máy chủ điều khiển, credential của role bị dùng từ nơi bất thường, API gọi từ IP độc hại.</li>
<li>Nhiều account: bật cho cả organization qua delegated administrator.</li>
<li>Tự động phản ứng: finding → <b>Amazon EventBridge</b> → Lambda cô lập instance hoặc SNS báo đội trực.</li>
</ul>

<h3>Amazon Macie</h3>
<p>Dịch vụ bảo mật dữ liệu, dùng <b>machine learning và pattern matching</b> để phát hiện <b>dữ liệu nhạy cảm trong Amazon S3</b> (thông tin cá nhân, dữ liệu tài chính, credential) và đánh giá bucket về mã hóa, truy cập công khai, chia sẻ ra ngoài. Macie phục vụ <b>phân loại dữ liệu</b> (data classification). Macie chỉ làm việc với S3: dữ liệu nhạy cảm trong RDS hay DynamoDB không phải việc của Macie.</p>

<h3>Amazon Inspector</h3>
<p>Dịch vụ <b>quản lý lỗ hổng</b>: tự phát hiện và quét liên tục <b>EC2 instance, container image trong Amazon ECR và Lambda function</b> để tìm lỗ hổng phần mềm và việc lộ ra mạng ngoài ý muốn. Với EC2, quét dựa trên agent cần instance được Systems Manager quản lý (SSM Agent); cũng có chế độ quét agentless dựa trên EBS snapshot.</p>
<div class="box trap"><b>⚠️ Bẫy hay gặp</b>
<p><b>Inspector</b> tìm lỗ hổng <i>có thể bị khai thác</i> (CVE, cổng lộ). <b>GuardDuty</b> tìm dấu hiệu <i>đang bị tấn công</i>. <b>Macie</b> tìm <i>dữ liệu nhạy cảm</i>. Đề thường đưa cả ba vào bốn đáp án: đọc kỹ động từ "vulnerabilities", "threats / malicious activity", "sensitive data / PII".</p>
</div>

<h3>Amazon Detective và AWS Security Hub</h3>
<ul>
<li><b>Amazon Detective</b>: giúp phân tích, điều tra và nhanh chóng xác định nguyên nhân gốc của finding hoặc hoạt động đáng ngờ, bằng cách dựng đồ thị quan hệ từ log. Dùng <b>sau khi</b> GuardDuty báo động.</li>
<li><b>AWS Security Hub</b> (tài liệu AWS hiện gọi phần quản lý tình trạng bảo mật là <b>AWS Security Hub CSPM</b>): gom finding từ GuardDuty, Inspector, Macie, IAM Access Analyzer, Firewall Manager và đối tác về một nơi, một định dạng; đồng thời chạy kiểm tra tự động theo các chuẩn như AWS Foundational Security Best Practices, CIS, PCI DSS.</li>
</ul>

<h3>AWS CloudTrail: ai đã làm gì</h3>
<ul>
<li><b>Event history</b>: sẵn có, lưu <b>90 ngày</b> gần nhất các <b>management event</b> của từng Region, xem và tải được, không sửa được.</li>
<li>Muốn giữ lâu hơn hoặc ghi thêm loại khác: tạo <b>trail</b> đẩy log vào S3 (và CloudWatch Logs để cảnh báo), hoặc dùng CloudTrail Lake để truy vấn SQL.</li>
<li><b>Management event</b>: thao tác quản trị (tạo, xóa, sửa tài nguyên). <b>Data event</b>: thao tác trên dữ liệu (GetObject, PutObject của S3, Invoke của Lambda); khối lượng lớn nên phải chủ động bật. <b>Insights event</b>: phát hiện mức gọi API bất thường.</li>
<li><b>Log file integrity validation</b>: xác định log có bị sửa, bị xóa hay còn nguyên sau khi CloudTrail giao. Kết hợp bucket có Object Lock và account log riêng để chống xóa dấu vết.</li>
<li><b>Organization trail</b>: một trail cho management account và mọi member account.</li>
</ul>

<h3>AWS Config: cấu hình thay đổi ra sao</h3>
<ul>
<li>Ghi lại cấu hình tài nguyên, quan hệ giữa chúng và <b>lịch sử thay đổi</b>.</li>
<li><b>Config rules</b> (managed hoặc custom bằng Lambda) đánh giá tài nguyên có tuân thủ không, ví dụ "EBS volume phải mã hóa", "security group không mở cổng 22 cho 0.0.0.0/0", "bucket không public".</li>
<li><b>Remediation</b>: tự chạy Systems Manager Automation document để sửa tài nguyên vi phạm.</li>
<li><b>Conformance pack</b>: bộ rule và remediation đóng gói theo một khung compliance, triển khai cho cả organization. <b>Aggregator</b> gom kết quả nhiều account, nhiều Region.</li>
</ul>
<table>
<tr><th>Tình huống</th><th>CloudTrail</th><th>Config</th></tr>
<tr><td>"Ai đã xóa security group lúc 2 giờ sáng?"</td><td>✔</td><td></td></tr>
<tr><td>"Security group này trông thế nào vào tuần trước?"</td><td></td><td>✔</td></tr>
<tr><td>"Cảnh báo khi có volume không mã hóa và tự sửa"</td><td></td><td>✔ (rule + remediation)</td></tr>
</table>

<h3>Compliance: gắn công nghệ AWS với yêu cầu tuân thủ</h3>
<ul>
<li><b>AWS Artifact</b>: tải theo yêu cầu các tài liệu bảo mật và tuân thủ của AWS (báo cáo SOC, chứng nhận ISO, PCI) và quản lý thỏa thuận như BAA. Đây là bằng chứng cho phần "của cloud".</li>
<li>Phần "trong cloud" do bạn chứng minh: Config rules và conformance pack, chuẩn trong Security Hub, AWS Audit Manager thu thập bằng chứng liên tục.</li>
<li><b>Systems Manager Patch Manager</b>: vá OS theo lịch và báo cáo mức tuân thủ bản vá cho cả đội máy.</li>
<li><b>AWS Trusted Advisor</b>: kiểm tra nhanh các lỗi cấu hình phổ biến (security group mở rộng, MFA cho root).</li>
</ul>
<div class="box example"><b>🍰 Ví dụ: BánhNgon</b>
<p>BánhNgon xử lý thanh toán thẻ nên phải tuân thủ PCI DSS. Minh tải báo cáo PCI của AWS từ Artifact cho kiểm toán viên. Trong các account, GuardDuty, Inspector và Macie bật cho cả organization, finding gom về Security Hub ở account Audit. Một Config rule phát hiện bucket bị mở public sẽ kích hoạt Automation document đóng lại ngay. Organization trail ghi mọi API call vào bucket có Object Lock ở account Log Archive.</p>
</div>

<div class="box exam"><b>🎯 Đề thi hay hỏi</b><ul>
<li>"detect compromised instances / unusual API activity / crypto mining" → <b>GuardDuty</b></li>
<li>"discover PII in S3 buckets" → <b>Macie</b></li>
<li>"scan EC2 and container images for software vulnerabilities" → <b>Inspector</b></li>
<li>"investigate root cause of a security finding" → <b>Detective</b></li>
<li>"single view of security findings across accounts" → <b>Security Hub</b></li>
<li>"who made this API call" → <b>CloudTrail</b>; "track configuration changes / evaluate compliance" → <b>AWS Config</b></li>
<li>"download AWS compliance reports (SOC, ISO)" → <b>AWS Artifact</b></li>
<li>"automatically remediate noncompliant resources" → <b>Config rule + Systems Manager Automation</b></li>
</ul></div>
`,
    summary: [
      "GuardDuty phát hiện mối đe dọa từ CloudTrail management events, VPC flow logs, DNS logs; không cần agent.",
      "Macie tìm dữ liệu nhạy cảm trong S3; Inspector quét lỗ hổng trên EC2, image ECR, Lambda.",
      "Detective điều tra nguyên nhân gốc; Security Hub gom finding và chấm điểm theo chuẩn bảo mật.",
      "CloudTrail trả lời ai gọi API nào; Event history giữ 90 ngày management event, lâu hơn thì tạo trail vào S3.",
      "AWS Config ghi lịch sử cấu hình, đánh giá bằng rule, tự khắc phục qua Systems Manager Automation.",
      "AWS Artifact cung cấp báo cáo tuân thủ của AWS; phần của khách hàng chứng minh bằng Config, Security Hub, Audit Manager.",
      "Tự động phản ứng: finding → EventBridge → Lambda hoặc SNS.",
    ],
    terms: [
      ["threat detection", "phát hiện mối đe dọa đang diễn ra"],
      ["finding", "phát hiện: một cảnh báo do dịch vụ bảo mật sinh ra"],
      ["sensitive data discovery", "tìm dữ liệu nhạy cảm"],
      ["PII", "thông tin định danh cá nhân"],
      ["vulnerability", "lỗ hổng phần mềm có thể bị khai thác"],
      ["management events", "sự kiện thao tác quản trị tài nguyên"],
      ["data events", "sự kiện thao tác trên dữ liệu (ví dụ đọc ghi object S3)"],
      ["log file integrity validation", "kiểm tra log CloudTrail có bị sửa đổi không"],
      ["conformance pack", "bộ Config rule đóng gói theo khung tuân thủ"],
      ["remediation", "khắc phục tài nguyên không tuân thủ"],
      ["security posture", "tình trạng bảo mật tổng thể"],
    ],
  },
  // ───────────────────────── 1-9 ─────────────────────────
  {
    id: "1-9",
    module: 1,
    title: "Mã hóa và quản lý khóa: AWS KMS, CloudHSM, ACM",
    mins: 26,
    goals: [
      "Chọn loại KMS key phù hợp và hiểu envelope encryption",
      "Viết chính sách truy cập khóa: key policy, IAM policy, grant, cross-account",
      "Chọn kiểu mã hóa at rest cho S3, EBS, RDS, DynamoDB, EFS và xử lý tài nguyên chưa mã hóa",
      "Mã hóa in transit bằng TLS với ACM; hiểu rotation của khóa và gia hạn chứng chỉ",
    ],
    html: `
<h3>Hai trạng thái của dữ liệu</h3>
<ul>
<li><b>Encryption at rest</b>: mã hóa dữ liệu khi lưu (trên đĩa, trong bucket, trong backup). Công cụ chính: <b>AWS KMS</b>.</li>
<li><b>Encryption in transit</b>: mã hóa khi truyền qua mạng. Công cụ chính: <b>TLS</b> với chứng chỉ từ <b>AWS Certificate Manager (ACM)</b>, hoặc VPN, MACsec.</li>
</ul>
<div class="box idea"><b>🧠 Hiểu đơn giản</b>
<p>KMS giống một két sắt giữ chìa khóa chủ, và chìa khóa chủ không bao giờ rời két. Muốn khóa một lô hàng, bạn nhờ két tạo một chìa con (data key), dùng chìa con khóa hàng, rồi cất chìa con đã được chìa chủ khóa lại ngay bên cạnh lô hàng. Đó là <b>envelope encryption</b>.</p>
</div>

<h3>AWS KMS: các loại khóa</h3>
<table>
<tr><th>Loại</th><th>Ai tạo và quản lý</th><th>Key policy, kiểm toán</th><th>Rotation</th></tr>
<tr><td><b>AWS owned key</b></td><td>AWS, dùng chung cho nhiều account</td><td>Bạn không thấy, không quản lý</td><td>AWS tự quyết</td></tr>
<tr><td><b>AWS managed key</b> (<code>aws/s3</code>, <code>aws/ebs</code>…)</td><td>AWS tạo trong account của bạn cho một dịch vụ</td><td>Xem được, không sửa được policy; có trong CloudTrail</td><td>Tự động <b>mỗi năm</b>, không tắt được</td></tr>
<tr><td><b>Customer managed key</b></td><td>Bạn</td><td>Toàn quyền: key policy, grant, bật tắt, xóa; có trong CloudTrail</td><td>Tự động là <b>tùy chọn</b> (mặc định chu kỳ 365 ngày), có rotation theo yêu cầu</td></tr>
</table>
<ul>
<li>KMS key được bảo vệ bởi HSM đạt chuẩn <b>FIPS 140-3 Security Level 3</b> và không bao giờ rời KMS ở dạng chưa mã hóa.</li>
<li>Khi rotation, KMS key vẫn là <b>cùng một tài nguyên</b> (ID, ARN không đổi), KMS giữ lại mọi phiên bản key material cũ nên dữ liệu cũ vẫn giải mã được, ứng dụng không phải sửa gì.</li>
<li>Rotation tự động chỉ hỗ trợ <b>symmetric encryption key có key material do KMS sinh</b>. Khóa asymmetric, HMAC và khóa trong custom key store phải rotation thủ công (tạo khóa mới và đổi alias).</li>
<li>Xóa khóa: phải đặt thời gian chờ <b>7 đến 30 ngày</b> (mặc định 30); trong thời gian đó có thể hủy lệnh xóa. Xóa xong là mất vĩnh viễn mọi dữ liệu mã hóa bằng khóa ấy. Muốn tạm ngừng thì <b>disable</b> khóa.</li>
<li><b>Multi-Region key</b>: các khóa cùng key ID và key material ở nhiều Region, mã hóa ở Region này và giải mã ở Region khác mà không phải mã hóa lại. Dùng cho DR và ứng dụng global. KMS key thường thì chỉ thuộc một Region.</li>
</ul>
<p>Cần customer managed key khi đề nói: "control / audit key usage", "rotate on our own schedule", "share encrypted data with another account", "disable the key immediately", "separate key administrators from key users".</p>

<h3>Chính sách truy cập khóa</h3>
<ul>
<li>Mỗi KMS key <b>phải có key policy</b>. Không principal nào, kể cả root user của account hay người tạo khóa, có quyền với khóa nếu không được cho phép rõ ràng trong key policy, IAM policy hoặc grant.</li>
<li>IAM policy <b>chỉ có tác dụng nếu key policy cho phép</b> (key policy mặc định ủy quyền cho account, nhờ đó IAM policy mới hoạt động).</li>
<li><b>Cross-account</b>: cần quyền trong <b>key policy của khóa</b> và trong <b>IAM policy ở account bên ngoài</b>.</li>
<li><b>Grant</b>: cấp quyền dùng khóa cho một principal hoặc AWS service, thường là quyền tạm thời (tạo, dùng, rồi xóa). Các dịch vụ tích hợp như EBS dùng grant.</li>
<li>Tách vai trò: <b>key administrator</b> (quản lý, không được dùng để mã hóa) và <b>key user</b> (Encrypt, Decrypt, GenerateDataKey).</li>
<li>Condition <code>kms:ViaService</code>: chỉ cho dùng khóa thông qua một dịch vụ nhất định (ví dụ chỉ qua S3).</li>
</ul>

<h3>AWS CloudHSM và custom key store</h3>
<p><b>AWS CloudHSM</b> cung cấp HSM <b>single-tenant</b> (dành riêng cho bạn), đạt FIPS 140-2 hoặc 140-3 level 3; bạn toàn quyền với thuật toán và khóa, AWS không truy cập được khóa. Chọn khi quy định yêu cầu <b>phần cứng dành riêng</b>, tự quản lý HSM, hoặc cần chuẩn như PKCS #11. Đổi lại bạn tự lo cluster, người dùng HSM và sao lưu, nên vận hành nặng hơn KMS. Muốn vừa có HSM riêng vừa giữ tích hợp KMS với các dịch vụ AWS: tạo <b>custom key store</b> của KMS trỏ vào cluster CloudHSM.</p>
<table>
<tr><th>Từ khóa trong đề</th><th>Chọn</th></tr>
<tr><td>"least operational overhead", "integrated with AWS services", "audit key usage"</td><td>AWS KMS</td></tr>
<tr><td>"dedicated / single-tenant HSM", "full control of HSM"</td><td>AWS CloudHSM</td></tr>
<tr><td>"keys generated and stored on premises, imported"</td><td>KMS với imported key material</td></tr>
</table>

<h3>Mã hóa at rest trên Amazon S3</h3>
<table>
<tr><th>Kiểu</th><th>Khóa</th><th>Chọn khi</th></tr>
<tr><td><b>SSE-S3</b></td><td>S3 quản lý hoàn toàn</td><td>Mặc định: từ 5/1/2023 mọi object mới đều tự được mã hóa, không thêm phí</td></tr>
<tr><td><b>SSE-KMS</b></td><td>KMS key (AWS managed hoặc customer managed)</td><td>Cần kiểm toán việc dùng khóa, kiểm soát quyền giải mã riêng, rotation theo ý, chia sẻ cross-account</td></tr>
<tr><td><b>DSSE-KMS</b></td><td>KMS, hai lớp mã hóa</td><td>Quy định yêu cầu mã hóa hai lớp</td></tr>
<tr><td><b>SSE-C</b></td><td>Bạn gửi khóa kèm mỗi request; S3 không lưu khóa</td><td>Phải tự giữ khóa ngoài AWS nhưng muốn S3 thực hiện mã hóa. Từ tháng 4/2026, SSE-C bị tắt mặc định trên bucket mới</td></tr>
<tr><td><b>Client-side encryption</b></td><td>Ứng dụng mã hóa trước khi upload</td><td>AWS không bao giờ được thấy dữ liệu gốc</td></tr>
</table>
<ul>
<li><b>S3 Bucket Key</b>: giảm số lần S3 gọi KMS, có thể giảm chi phí request KMS của SSE-KMS tới 99%. Dùng khi bucket SSE-KMS có lượng request lớn.</li>
<li>Bắt buộc một kiểu mã hóa: đặt default encryption cho bucket và dùng bucket policy Deny PutObject khi header mã hóa không đúng.</li>
<li>Bắt buộc HTTPS: bucket policy Deny khi <code>aws:SecureTransport</code> là false.</li>
</ul>

<h3>Mã hóa at rest ở các dịch vụ khác</h3>
<ul>
<li><b>EBS</b>: volume mã hóa bảo vệ dữ liệu trên đĩa, dữ liệu truyền giữa instance và volume, mọi snapshot tạo từ volume và volume khôi phục từ snapshot đó. <b>Encryption by default</b> là thiết lập theo từng Region, áp cho volume và bản sao snapshot <b>mới</b>, không ảnh hưởng volume có sẵn. Volume chưa mã hóa: snapshot → copy snapshot có bật mã hóa → tạo volume mới.</li>
<li><b>RDS</b>: <b>không bật được mã hóa tại chỗ</b> cho DB instance đang có. Instance chưa mã hóa: tạo snapshot → copy thành snapshot mã hóa → restore thành instance mới. RDS User Guide hiện còn nêu hai cách ít downtime hơn: blue/green deployment, hoặc tạo read replica mã hóa <b>trong cùng Region</b> rồi promote (tài liệu ôn cũ thường ghi là không làm được cách này). Instance đã mã hóa thì không thể có read replica không mã hóa; replica ở Region khác phải dùng KMS key của Region đích.</li>
<li><b>DynamoDB</b>: mọi dữ liệu luôn được mã hóa at rest; chọn AWS owned key (mặc định), AWS managed key hoặc customer managed key.</li>
<li><b>EFS</b>: thiết lập mã hóa at rest không đổi được sau khi tạo file system; mã hóa in transit bật khi mount bằng EFS mount helper (TLS).</li>
<li><b>Chia sẻ snapshot mã hóa</b> (EBS, RDS) cho account khác: snapshot phải mã hóa bằng <b>customer managed key</b> và phải chia sẻ cả khóa đó; snapshot dùng AWS managed key mặc định không chia sẻ được. Snapshot mã hóa không thể để public.</li>
</ul>
<div class="box trap"><b>⚠️ Bẫy hay gặp</b>
<p>"Bật mã hóa cho RDS instance đang chạy" bằng cách sửa instance: không có tùy chọn đó. "Copy snapshot mã hóa sang Region khác": KMS key là regional, phải chỉ định khóa ở Region đích (hoặc dùng multi-Region key). "User có quyền s3:GetObject nhưng bị AccessDenied với object SSE-KMS": thiếu <code>kms:Decrypt</code> trên khóa.</p>
</div>

<h3>Mã hóa in transit: TLS và AWS Certificate Manager</h3>
<ul>
<li><b>ACM</b> cấp, lưu và triển khai chứng chỉ TLS cho các dịch vụ tích hợp: <b>Elastic Load Balancing, CloudFront, API Gateway</b>… Chứng chỉ public của ACM không tính phí.</li>
<li><b>Managed renewal</b>: ACM tự gia hạn chứng chỉ do ACM cấp (với DNS validation, giữ nguyên bản ghi CNAME là đủ). Chứng chỉ public của ACM hiện có hiệu lực <b>198 ngày</b> và ACM bắt đầu quy trình gia hạn 45 ngày trước khi hết hạn.</li>
<li>Chứng chỉ <b>import</b> từ nơi khác: ACM <b>không tự gia hạn</b>; bạn phải theo dõi ngày hết hạn (ACM phát event qua EventBridge, có Config rule kiểm tra) và import lại.</li>
<li>Chứng chỉ ACM là tài nguyên <b>regional</b>. Dùng với <b>CloudFront</b> thì phải yêu cầu hoặc import ở <b>US East (N. Virginia)</b>; dùng với ALB thì ở Region của ALB.</li>
<li>Chứng chỉ nội bộ (tên miền private, mTLS giữa microservice): <b>AWS Private CA</b>.</li>
<li>TLS kết thúc ở đâu: ALB hoặc CloudFront giải mã (TLS termination) rồi có thể mã hóa lại tới backend; cần mã hóa đầu-cuối không giải mã giữa đường thì dùng <b>NLB với TCP listener</b> (passthrough) và đặt chứng chỉ trên máy đích.</li>
</ul>

<h3>Rotation: khóa, secret, chứng chỉ</h3>
<table>
<tr><th>Đối tượng</th><th>Cơ chế</th></tr>
<tr><td>AWS managed key</td><td>Tự động mỗi năm</td></tr>
<tr><td>Customer managed key (symmetric, KMS sinh)</td><td>Bật automatic rotation hoặc rotation theo yêu cầu</td></tr>
<tr><td>Khóa asymmetric, HMAC, custom key store</td><td>Thủ công: tạo khóa mới, trỏ alias sang</td></tr>
<tr><td>Mật khẩu database, API key</td><td>Secrets Manager rotation</td></tr>
<tr><td>Chứng chỉ do ACM cấp</td><td>Managed renewal</td></tr>
<tr><td>Chứng chỉ import</td><td>Tự gia hạn và import lại</td></tr>
<tr><td>Access key của IAM user</td><td>Tự đổi; tốt hơn là thay bằng role</td></tr>
</table>
<div class="box example"><b>🍰 Ví dụ: BánhNgon</b>
<p>Dữ liệu đơn hàng của BánhNgon nằm trong Aurora mã hóa bằng customer managed key "banhngon-orders", bật automatic rotation. Key policy tách đội bảo mật (quản trị khóa) khỏi role của ứng dụng (chỉ Encrypt, Decrypt). Hóa đơn PDF lưu trong S3 với SSE-KMS và S3 Bucket Key để giảm phí KMS. Website dùng chứng chỉ ACM: một chứng chỉ ở N. Virginia cho CloudFront, một ở Singapore cho ALB, cả hai tự gia hạn.</p>
</div>

<div class="box exam"><b>🎯 Đề thi hay hỏi</b><ul>
<li>"audit who used the encryption key / control rotation" → <b>SSE-KMS với customer managed key</b></li>
<li>"encryption with no key management effort" → <b>SSE-S3</b> hoặc AWS managed key</li>
<li>"dedicated single-tenant HSM" → <b>AWS CloudHSM</b></li>
<li>"encrypt an existing unencrypted RDS DB / EBS volume" → <b>snapshot → encrypted copy → restore</b></li>
<li>"share encrypted snapshot with another account" → customer managed key + chia sẻ khóa qua key policy</li>
<li>"HTTPS for ALB / CloudFront with automatic certificate renewal" → <b>ACM</b> (CloudFront: chứng chỉ ở us-east-1)</li>
<li>"reduce KMS request costs for S3" → <b>S3 Bucket Key</b></li>
<li>"enforce HTTPS-only access to bucket" → bucket policy <code>aws:SecureTransport</code></li>
</ul></div>
`,
    summary: [
      "Customer managed key cho toàn quyền kiểm soát (key policy, rotation, kiểm toán, cross-account); AWS managed key tự rotation mỗi năm và không sửa được policy.",
      "Rotation giữ nguyên key ID và giữ key material cũ; rotation tự động chỉ cho symmetric key do KMS sinh.",
      "Truy cập khóa cần key policy cho phép; cross-account cần key policy và IAM policy ở account kia.",
      "Xóa KMS key phải chờ 7 đến 30 ngày; multi-Region key để giải mã ở Region khác không cần mã hóa lại.",
      "CloudHSM khi cần HSM single-tenant dành riêng; KMS khi cần ít vận hành và tích hợp sẵn.",
      "S3: SSE-S3 mặc định, SSE-KMS khi cần kiểm soát và kiểm toán khóa, S3 Bucket Key để giảm phí KMS.",
      "RDS và EBS chưa mã hóa: snapshot → copy có mã hóa → restore; chia sẻ snapshot mã hóa cần customer managed key.",
      "ACM tự gia hạn chứng chỉ do nó cấp, không gia hạn chứng chỉ import; CloudFront cần chứng chỉ ở US East (N. Virginia).",
    ],
    terms: [
      ["encryption at rest", "mã hóa dữ liệu khi lưu trữ"],
      ["envelope encryption", "mã hóa dữ liệu bằng data key, rồi mã hóa data key bằng KMS key"],
      ["customer managed key", "KMS key do bạn tạo và toàn quyền quản lý"],
      ["AWS managed key", "KMS key AWS tạo trong account của bạn cho một dịch vụ"],
      ["key policy", "resource-based policy của KMS key"],
      ["grant", "cơ chế cấp quyền dùng KMS key, thường tạm thời"],
      ["key rotation", "xoay vòng khóa: thay key material mới"],
      ["key material", "chuỗi bit bí mật thật sự dùng để mã hóa"],
      ["single-tenant", "dành riêng cho một khách hàng"],
      ["TLS termination", "điểm giải mã TLS (ví dụ tại load balancer)"],
      ["managed renewal", "ACM tự gia hạn chứng chỉ"],
      ["multi-Region key", "KMS key có bản sao cùng key material ở nhiều Region"],
    ],
  },
  // ───────────────────────── 1-10 ─────────────────────────
  {
    id: "1-10",
    module: 1,
    title: "Bảo vệ dữ liệu: truy cập S3, lưu giữ, sao lưu, nhân bản và quản trị dữ liệu",
    mins: 24,
    goals: [
      "Thiết kế chính sách truy cập dữ liệu trên S3: bucket policy, Block Public Access, access point, presigned URL",
      "Đáp ứng yêu cầu lưu giữ (retention) và chống xóa: Versioning, MFA delete, Object Lock, lifecycle",
      "Thiết kế sao lưu và nhân bản dữ liệu để phục hồi: AWS Backup, Vault Lock, S3 Replication, snapshot",
      "Phân loại và quản trị dữ liệu: Macie, tag, Lake Formation",
    ],
    html: `
<h3>Bốn câu hỏi của data security</h3>
<p>Task 1.3 xoay quanh bốn câu hỏi: <b>ai được truy cập</b> dữ liệu (access và governance), dữ liệu <b>thuộc loại gì</b> (classification), phải <b>giữ bao lâu và có được xóa không</b> (retention), và <b>mất thì lấy lại thế nào</b> (recovery). Phần mã hóa đã học ở bài 1-9.</p>

<h3>Kiểm soát truy cập S3</h3>
<table>
<tr><th>Công cụ</th><th>Dùng để</th></tr>
<tr><td><b>Bucket policy</b></td><td>Resource-based policy của bucket: cấp cross-account, ép điều kiện (HTTPS, VPC endpoint, organization, kiểu mã hóa)</td></tr>
<tr><td><b>IAM policy</b></td><td>Cấp quyền cho principal trong account</td></tr>
<tr><td><b>Block Public Access</b></td><td>Công tắc an toàn ghi đè mọi policy và ACL public; đặt được ở mức organization, account, bucket và access point</td></tr>
<tr><td><b>Object Ownership</b></td><td>Mặc định là Bucket owner enforced: <b>ACL bị tắt</b>, chủ bucket sở hữu mọi object. AWS khuyến nghị giữ ACL tắt</td></tr>
<tr><td><b>Access point</b></td><td>Endpoint có tên gắn vào bucket, mỗi cái một policy riêng; giới hạn được chỉ nhận request từ một VPC. Hợp với bucket dùng chung cho nhiều ứng dụng</td></tr>
<tr><td><b>Presigned URL</b></td><td>Cấp quyền tải lên hoặc tải xuống <b>có thời hạn</b> cho một object mà không sửa bucket policy; URL dùng quyền của người tạo ra nó</td></tr>
</table>
<ul>
<li>Bucket, access point và object mới mặc định <b>không cho truy cập public</b>.</li>
<li>Presigned URL: tạo bằng console thì hạn từ 1 phút đến 12 giờ; bằng CLI hoặc SDK thì tối đa <b>7 ngày</b>. Nếu tạo bằng credential tạm thời thì URL hết hiệu lực khi credential hết hạn.</li>
<li>Condition hay dùng trong bucket policy: <code>aws:SecureTransport</code>, <code>aws:SourceVpce</code>, <code>aws:PrincipalOrgID</code>, <code>s3:x-amz-server-side-encryption</code>.</li>
</ul>
<div class="box idea"><b>🧠 Hiểu đơn giản</b>
<p>Bucket policy là nội quy dán ở cửa kho. Block Public Access là thanh chắn "cấm mở cửa ra đường" dù nội quy có viết gì. Presigned URL là vé vào cửa một lần có ghi giờ hết hạn, phát cho đúng một món hàng.</p>
</div>

<h3>Chống xóa và sửa: Versioning, MFA delete, Object Lock</h3>
<ul>
<li><b>S3 Versioning</b>: giữ mọi phiên bản. Xóa object chỉ thêm <b>delete marker</b>, phiên bản cũ vẫn còn và khôi phục được. Đã bật thì bucket không trở về trạng thái chưa versioning, chỉ <b>suspend</b> được.</li>
<li><b>MFA delete</b>: đòi thêm mã MFA khi <b>xóa vĩnh viễn một phiên bản</b> hoặc <b>đổi trạng thái versioning</b>. Chỉ chủ bucket bằng <b>root account</b> bật được.</li>
<li><b>S3 Object Lock</b>: mô hình <b>WORM</b> (write once, read many), cần bucket bật Versioning; bật được cho cả bucket có sẵn.</li>
</ul>
<table>
<tr><th>Object Lock</th><th>Hành vi</th></tr>
<tr><td><b>Compliance mode</b></td><td>Trong thời gian retention, <b>không ai</b> ghi đè hay xóa được phiên bản được bảo vệ, kể cả root user; không rút ngắn được retention</td></tr>
<tr><td><b>Governance mode</b></td><td>Người dùng thường không xóa được; ai có quyền đặc biệt <code>s3:BypassGovernanceRetention</code> thì vượt qua được</td></tr>
<tr><td><b>Legal hold</b></td><td>Bảo vệ như retention nhưng <b>không có ngày hết hạn</b>; giữ tới khi gỡ bỏ</td></tr>
</table>
<div class="box trap"><b>⚠️ Bẫy hay gặp</b>
<p>"Regulatory requirement: không ai, kể cả admin, được xóa trong 7 năm" → Object Lock <b>compliance mode</b>. Nếu đề cho phép "một số admin được xóa khi cần" → governance mode. Versioning đơn thuần không đủ vì người có quyền vẫn xóa được từng phiên bản.</p>
</div>

<h3>Retention và lifecycle</h3>
<ul>
<li><b>S3 Lifecycle</b>: rule gồm <b>transition action</b> (chuyển storage class theo tuổi object, ví dụ sang S3 Glacier Deep Archive để lưu trữ dài hạn giá rẻ) và <b>expiration action</b> (xóa khi hết hạn lưu giữ). Với bucket có versioning, đặt thêm rule cho noncurrent version để không trả tiền mãi cho bản cũ.</li>
<li>Retention của log: đặt retention cho log group của CloudWatch Logs; log CloudTrail trong S3 dùng lifecycle.</li>
<li>Database: retention của automated backup; DynamoDB TTL tự xóa item hết hạn.</li>
<li><b>Amazon Data Lifecycle Manager</b>: tự tạo và xóa EBS snapshot, AMI theo lịch.</li>
</ul>

<h3>Sao lưu và phục hồi dữ liệu</h3>
<table>
<tr><th>Dịch vụ</th><th>Cơ chế phục hồi</th></tr>
<tr><td>Amazon RDS, Aurora</td><td>Automated backup với point-in-time recovery; retention đặt từ <b>0 đến 35 ngày</b> (0 là tắt). Manual snapshot giữ tới khi bạn xóa</td></tr>
<tr><td>DynamoDB</td><td>Point-in-time recovery: khôi phục tới từng giây trong tối đa <b>35 ngày</b> gần nhất; on-demand backup để giữ lâu dài</td></tr>
<tr><td>EBS</td><td>Snapshot (incremental, lưu trong S3 do AWS quản lý); copy được sang Region và account khác</td></tr>
<tr><td>S3</td><td>Versioning, Replication, AWS Backup</td></tr>
<tr><td>Lỡ tay xóa EBS volume, snapshot hoặc AMI</td><td><b>Recycle Bin</b>: khôi phục trong thời gian retention đã đặt</td></tr>
</table>
<p><b>AWS Backup</b> tập trung và tự động hóa việc bảo vệ dữ liệu cho nhiều dịch vụ (EBS, RDS, Aurora, DynamoDB, EFS, FSx, S3…) bằng <b>backup plan</b> (lịch, retention, lifecycle sang cold storage). Điểm ăn tiền trong đề:</p>
<ul>
<li><b>Cross-Region copy</b> và <b>cross-account copy</b> trong organization: bản sao ở account khác vẫn an toàn khi account chính bị xâm nhập (chống ransomware).</li>
<li><b>Backup policy</b> của Organizations: áp backup plan cho mọi account từ một nơi.</li>
<li><b>AWS Backup Vault Lock</b>: WORM cho backup vault. <b>Compliance mode</b>: sau thời gian grace (tối thiểu 3 ngày), vault và lock bất biến, không user nào kể cả AWS thay đổi hay xóa được. <b>Governance mode</b>: người có đủ quyền IAM gỡ được lock.</li>
</ul>

<h3>Nhân bản dữ liệu: S3 Replication</h3>
<ul>
<li><b>Cross-Region Replication (CRR)</b>: sao sang bucket ở Region khác, cho DR, compliance về khoảng cách địa lý, giảm độ trễ. <b>Same-Region Replication (SRR)</b>: gom log, tách bản sao sang account khác trong cùng Region.</li>
<li>Bucket nguồn và đích đều phải <b>bật Versioning</b>. Bucket đích có thể thuộc account khác (đổi quyền sở hữu bản sao sang account đích để bảo vệ thêm).</li>
<li>Replication chỉ áp cho <b>object mới</b> từ lúc bật; object có sẵn dùng <b>S3 Batch Replication</b>.</li>
<li><b>Delete marker không được nhân bản theo mặc định</b>, nên thao tác xóa ở nguồn không tự lan sang đích.</li>
<li><b>S3 Replication Time Control (S3 RTC)</b>: khi cần cam kết thời gian, nhân bản hầu hết object trong vài giây và có SLA trong vòng <b>15 phút</b>.</li>
<li>Object SSE-KMS: phải bật tùy chọn nhân bản object mã hóa KMS và chỉ định KMS key ở Region đích.</li>
</ul>
<p>Nhân bản <b>không thay thế backup</b>: dữ liệu bị ghi đè sai sẽ được nhân bản y nguyên. Kết hợp Versioning (quay lại bản cũ) với Replication (chống mất Region).</p>

<h3>Phân loại và quản trị dữ liệu</h3>
<ul>
<li><b>Data classification</b>: xác định mức nhạy cảm (public, internal, confidential, restricted) rồi áp control tương ứng. <b>Amazon Macie</b> tự tìm dữ liệu nhạy cảm trong S3; <b>tag</b> ghi nhãn phân loại để policy (ABAC), lifecycle và báo cáo dựa vào.</li>
<li><b>AWS Lake Formation</b>: quản lý quyền tập trung cho data lake trên S3, chi tiết tới <b>cột, hàng và ô</b>, áp cho Athena, Redshift Spectrum, EMR, Glue. Dùng khi "analysts chỉ được thấy một số cột".</li>
<li>Kiểm toán truy cập dữ liệu: CloudTrail data events, S3 server access logs.</li>
<li>Giám sát cấu hình: IAM Access Analyzer for S3 (bucket public hoặc chia sẻ ngoài), Config rules, Macie.</li>
</ul>
<div class="box example"><b>🍰 Ví dụ: BánhNgon</b>
<p>Luật yêu cầu BánhNgon giữ hóa đơn điện tử 10 năm, không được sửa xóa. Minh đặt bucket hóa đơn với Object Lock compliance mode 10 năm, lifecycle chuyển sang S3 Glacier Deep Archive sau 1 năm, CRR sang Region thứ hai. Database và EFS được AWS Backup sao lưu hằng ngày, copy sang account "Backup" riêng có Vault Lock. Ảnh hồ sơ khách tải lên được Macie quét mỗi tuần; bucket nào có căn cước công dân sẽ được gắn tag "restricted". Đội marketing truy vấn data lake qua Lake Formation và không thấy cột số điện thoại.</p>
</div>

<div class="box exam"><b>🎯 Đề thi hay hỏi</b><ul>
<li>"WORM / cannot be deleted by anyone including root for N years" → <b>S3 Object Lock compliance mode</b></li>
<li>"protect against accidental deletion, recover previous versions" → <b>S3 Versioning</b> (+ MFA delete)</li>
<li>"temporary access to a private object for an external user" → <b>presigned URL</b></li>
<li>"centralized backup across services and accounts" → <b>AWS Backup</b>; "immutable backups" → <b>Vault Lock</b></li>
<li>"replicate objects to another Region within a predictable time" → <b>CRR + S3 RTC</b></li>
<li>"column-level permissions on a data lake" → <b>Lake Formation</b></li>
<li>"ensure no bucket in the account can be made public" → <b>Block Public Access ở mức account</b> (hoặc organization)</li>
<li>"different access policies for many applications on one bucket" → <b>S3 access points</b></li>
</ul></div>
`,
    summary: [
      "S3 mặc định private, ACL tắt; Block Public Access là lớp chắn ghi đè policy public, đặt ở mức organization, account, bucket.",
      "Presigned URL cấp quyền có thời hạn cho một object bằng quyền của người tạo; tối đa 7 ngày với CLI hoặc SDK.",
      "Versioning chống xóa nhầm; MFA delete đòi MFA khi xóa vĩnh viễn; Object Lock compliance mode chặn cả root user.",
      "Lifecycle: transition để chuyển storage class, expiration để xóa khi hết hạn lưu giữ.",
      "AWS Backup tập trung sao lưu, copy cross-Region và cross-account; Vault Lock compliance mode làm backup bất biến.",
      "S3 Replication cần Versioning ở cả hai bucket, chỉ áp cho object mới, không nhân bản delete marker theo mặc định.",
      "Macie phân loại dữ liệu nhạy cảm trong S3; Lake Formation phân quyền tới cột, hàng, ô cho data lake.",
    ],
    terms: [
      ["data retention", "lưu giữ dữ liệu trong thời gian quy định"],
      ["data classification", "phân loại dữ liệu theo mức nhạy cảm"],
      ["WORM", "ghi một lần, đọc nhiều lần: không sửa xóa được"],
      ["legal hold", "giữ object vô thời hạn cho tới khi gỡ"],
      ["delete marker", "dấu đánh dấu object đã xóa trong bucket có versioning"],
      ["presigned URL", "URL có chữ ký và thời hạn để truy cập một object"],
      ["point-in-time recovery", "khôi phục về một thời điểm bất kỳ trong khoảng lưu giữ"],
      ["backup vault", "nơi chứa recovery point của AWS Backup"],
      ["immutable", "bất biến: không thể sửa hoặc xóa"],
      ["cross-Region replication", "nhân bản sang Region khác"],
      ["fine-grained access control", "phân quyền chi tiết (tới cột, hàng)"],
      ["data governance", "quản trị dữ liệu: ai được dùng dữ liệu nào, thế nào"],
    ],
  },
  // ── END ──
);
