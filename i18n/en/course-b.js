(function(){var I=window.CLF_I18N=window.CLF_I18N||{};var L=I.en=I.en||{};['q','course','lessons','glossary','services','domains','ui'].forEach(function(k){L[k]=L[k]||{};});
L.course["1-1"]={title:"IAM for architects: users, groups, roles, policies, and least privilege",goals:["Design a flexible permissions model with IAM users, groups, roles, and policies","Understand how AWS evaluates policies: implicit deny, explicit deny, permissions boundaries","Apply best practices for the root user and IAM users (MFA, no long-term access keys)","Revisit the shared responsibility model from a designer's point of view"],html:`
<h3>From CLF to SAA: the question shifts from "what is it" to "how do you design it"</h3>
<p>In CLF-C02 you only needed to know <i>what</i> IAM users, groups, roles, and policies are. In SAA-C03, the exam gives you a scenario with constraints ("least privilege", "no long-term credentials", "least operational overhead") and asks <b>which design fully meets them</b>. Domain 1 accounts for <b>30%</b> of the scored questions, the most of the 4 domains, and IAM appears in almost every security question.</p>
<div class="box idea"><b>🧠 In plain terms</b>
<p>Think of an AWS account as an office building. An <b>IAM user</b> is a permanent employee badge. A <b>group</b> is a department: you grant access by department instead of person by person. A <b>role</b> is a temporary visitor badge: anyone trusted can borrow it, and it deactivates itself when time is up. A <b>policy</b> is the sheet of paper that says "this badge opens these doors".</p>
</div>

<h3>Four building blocks and when to use them</h3>
<table>
<tr><th>Component</th><th>What it is</th><th>Use it when</th></tr>
<tr><td><b>IAM user</b></td><td>An identity with long-term credentials (password, access keys)</td><td>Use sparingly: only when an external tool does not support roles or federation</td></tr>
<tr><td><b>IAM group</b></td><td>A collection of users that share policies. A group is not a principal and cannot be nested</td><td>Granting permissions by job function</td></tr>
<tr><td><b>IAM role</b></td><td>An identity with no long-term credentials; whoever "assumes" it receives temporary credentials</td><td>EC2/Lambda/ECS calling AWS, cross-account access, federation, AWS services acting on your behalf</td></tr>
<tr><td><b>Policy</b></td><td>A JSON document: Effect, Action, Resource, Condition (and Principal in resource-based policies)</td><td>Always: every permission comes from a policy</td></tr>
</table>
<p>AWS recommends that <b>humans</b> sign in through federation (IAM Identity Center or an identity provider) to receive temporary credentials, and that <b>workloads</b> running on AWS use IAM roles. Long-term IAM user access keys are the last resort.</p>

<h3>Policy types</h3>
<table>
<tr><th>Type</th><th>Attached to</th><th>Effect</th></tr>
<tr><td><b>Identity-based policy</b></td><td>Users, groups, roles</td><td>Grants permissions to an identity. Includes AWS managed, customer managed, and inline policies</td></tr>
<tr><td><b>Resource-based policy</b></td><td>Resources (S3 buckets, SQS queues, KMS keys, Lambda functions…)</td><td>Grants permissions to the named principals, including principals in other accounts</td></tr>
<tr><td><b>Permissions boundary</b></td><td>A user or role</td><td>Sets a ceiling: grants nothing, only restricts</td></tr>
<tr><td><b>Service control policy (SCP)</b></td><td>Organization root, OU, account</td><td>Sets a ceiling for a whole account (lesson 1-3)</td></tr>
<tr><td><b>Session policy</b></td><td>Passed when assuming a role</td><td>Narrows the permissions of that session only</td></tr>
</table>
<p><b>AWS managed policies</b> are convenient to start with but are often broader than needed. For true least privilege, write your own <b>customer managed policies</b> for each use case. An <b>inline policy</b> is tied to one identity; use it only when you want a strict one-to-one relationship.</p>

<h3>How AWS decides between Allow and Deny</h3>
<div class="flow"><span>Default: implicit deny</span><span>Explicit Deny in any policy? → Deny</span><span>Do the SCP, permissions boundary, and session policy all allow it?</span><span>Allow in an identity-based or resource-based policy? → Allow</span></div>
<ul>
<li><b>An explicit deny always wins</b>: one Deny statement in any policy overrides every Allow.</li>
<li>In the <b>same account</b>, the effective permissions are the <b>union</b> of identity-based and resource-based policies: an Allow in either one is enough.</li>
<li>With a <b>permissions boundary</b> and <b>SCPs</b>, the effective permissions are the <b>intersection</b>: the boundary, the SCP, and the identity-based policy must all allow the action.</li>
<li><b>Across accounts</b>: a policy must allow the request on <b>both sides</b> (lesson 1-2).</li>
</ul>
<div class="box trap"><b>⚠️ Common trap</b>
<p>Permissions boundaries and SCPs <b>never grant permissions</b>. If you attach a boundary that "allows S3 and EC2" to a role with no identity-based policy, the role still cannot do anything. Conversely, if you attach AdministratorAccess to a role whose boundary contains only S3, the role can use only S3.</p>
</div>

<h3>Least privilege in practice</h3>
<ul>
<li><b>Conditions</b> to tighten access further: <code>aws:SourceIp</code> (only from the corporate IP range), <code>aws:MultiFactorAuthPresent</code> (require MFA for sensitive operations), <code>aws:SecureTransport</code> (HTTPS only), <code>aws:RequestedRegion</code> (only allowed Regions), <code>aws:PrincipalOrgID</code> (only principals in the organization).</li>
<li><b>ABAC</b> (attribute-based access control): grant permissions based on tags, for example allow actions only on resources whose <code>project</code> tag matches the principal's tag. Adding a new project requires no new policy.</li>
<li><b>IAM Access Analyzer</b>: finds resources shared outside the account or organization, finds unused access, validates policy syntax, and generates least-privilege policies from activity recorded in CloudTrail.</li>
<li><b>Last accessed information</b>: shows which services a role actually used so that you can remove excess permissions.</li>
<li><b>Permissions boundaries</b> for delegation: let developers create roles for their applications but require a boundary, so they cannot escalate their own privileges beyond the ceiling.</li>
</ul>
<div class="box example"><b>🍰 Example: BanhNgon</b>
<p>BanhNgon is now a nationwide cake ordering platform with 40 engineers. Minh, now a solutions architect, does not want the platform team to create every role for every microservice. He gives developers <code>iam:CreateRole</code> with the condition that the new role <b>must have the permissions boundary</b> "BanhNgonAppBoundary" (only S3, DynamoDB, and SQS for that project). Developers serve themselves, while Minh still controls the permissions ceiling.</p>
</div>

<h3>Protecting the root user and IAM users</h3>
<ul>
<li><b>Root user</b>: do not use it for daily work, only for the few tasks that require root. Enable MFA (preferably a phishing-resistant type such as a passkey or security key), and do not create access keys for root.</li>
<li>In AWS Organizations you can <b>manage root access centrally</b>: remove the root credentials of member accounts entirely and perform privileged tasks from the management account. New accounts created in the organization have no root credentials by default.</li>
<li><b>IAM users</b> (when they are unavoidable): enable MFA, set a password policy, rotate access keys when needed (for example when an employee leaves), and delete unused users and keys.</li>
<li>Root-only tasks that the exam often mentions: enabling <b>MFA delete</b> on an S3 bucket, fixing a bucket policy that accidentally denies everyone, and closing a standalone account.</li>
</ul>

<h3>The shared responsibility model at the architecture level</h3>
<p>AWS is responsible for security <b>of</b> the cloud (data centers, hardware, hypervisor, infrastructure of managed services). You are responsible for security <b>in</b> the cloud. The boundary shifts with the type of service:</p>
<table>
<tr><th>Service type</th><th>You handle</th><th>AWS handles</th></tr>
<tr><td>EC2 (IaaS)</td><td>OS patching, firewall (security groups), applications, data, IAM</td><td>Physical infrastructure, hypervisor</td></tr>
<tr><td>RDS, ECS on Fargate (managed)</td><td>Network configuration, access permissions, encryption, data</td><td>Also: OS and engine patching, underlying infrastructure</td></tr>
<tr><td>S3, DynamoDB, Lambda (serverless)</td><td>Policies, encryption, data classification, code</td><td>The entire platform</td></tr>
</table>
<p>Whatever service you use, <b>data and access configuration are always your job</b>. SAA questions often build on this: choosing a managed service to "reduce operational overhead" means handing patching over to AWS.</p>

<div class="box exam"><b>🎯 What the exam asks</b><ul>
<li>"application on EC2 needs access to S3, no credentials stored" → an <b>IAM role</b> attached through an instance profile</li>
<li>"developers create roles but must not escalate privileges" → <b>permissions boundary</b></li>
<li>"identify resources shared with external accounts" → <b>IAM Access Analyzer</b></li>
<li>"require MFA for sensitive API calls" → the <code>aws:MultiFactorAuthPresent</code> condition</li>
<li>"user has Allow but still denied" → look for an <b>explicit Deny</b>, an SCP, or a permissions boundary</li>
<li>"scale permissions by project tags without new policies" → <b>ABAC</b> with tags</li>
</ul></div>
`,summary:["Humans use federation and temporary credentials; workloads use IAM roles; IAM users with long-term access keys are the last resort.","The default is implicit deny; an explicit Deny in any policy always wins over every Allow.","Permissions boundaries and SCPs only set a ceiling and grant nothing; the effective permissions are the intersection with the identity-based policy.","In the same account, an Allow in either the identity-based or the resource-based policy is enough; across accounts, both sides must allow it.","Root user: enable MFA, create no access keys, and use it only for required tasks; in Organizations, root access can be managed centrally.","IAM Access Analyzer finds external sharing and unused access and helps generate least-privilege policies.","Data and access configuration are always the customer's responsibility, even with serverless services."],terms:[["least privilege","granting only the permissions required for the job"],["identity-based policy","a policy attached to a user, group, or role"],["resource-based policy","a policy attached to a resource, with a Principal element"],["permissions boundary","the permissions ceiling of a user or role"],["explicit deny","a Deny statement written in a policy, which always wins over Allow"],["implicit deny","the default denial when there is no Allow"],["ABAC","attribute-based (tag-based) access control"],["instance profile","the container used to attach an IAM role to an EC2 instance"],["IAM Access Analyzer","a tool that analyzes external access and unused permissions"],["long-term credentials","credentials such as passwords and access keys that do not expire automatically"]]};
L.course["1-2"]={title:"Roles, AWS STS, cross-account access, and federation",goals:["Design cross-account access with IAM roles and AWS STS, and know when to use a resource-based policy instead","Understand trust policies, external IDs, and the confused deputy problem","Choose the right federation method: IAM Identity Center, SAML 2.0, OIDC, Amazon Cognito","Decide when to connect a directory (Active Directory) to IAM roles"],html:`
<h3>How a role works: two policies and one STS call</h3>
<p>Every IAM role has two parts: a <b>trust policy</b> (who can assume the role) and a <b>permissions policy</b> (what you can do after assuming it). When a principal calls <b>AWS Security Token Service (AWS STS)</b> with <code>AssumeRole</code>, STS returns <b>temporary credentials</b> made up of an access key, a secret key, and a session token that expire automatically.</p>
<div class="flow"><span>Principal (user, role, service)</span><span>sts:AssumeRole</span><span>Does the trust policy allow it?</span><span>Temporary credentials</span><span>Call AWS with the role's permissions</span></div>
<div class="box idea"><b>🧠 In plain terms</b>
<p>Assuming a role is like taking off your own company's staff jacket and putting on a partner company's visitor jacket: while you wear the visitor jacket you have <b>only the visitor jacket's permissions</b>, and you do not bring your old permissions with you. When time is up, you must return the jacket.</p>
</div>

<h3>Session duration and role chaining</h3>
<ul>
<li>An <code>AssumeRole</code> session lasts <b>1 hour</b> by default, with a minimum of 15 minutes. Each role has a <b>maximum session duration</b> setting from <b>1 to 12 hours</b>.</li>
<li><b>Role chaining</b> (using one role's credentials to assume another role) limits the session to a <b>maximum of 1 hour</b>.</li>
<li>Applications on EC2, ECS, EKS, and Lambda receive the role's temporary credentials, and AWS <b>refreshes them automatically</b>, so the application does not need to call AssumeRole again.</li>
</ul>
<table>
<tr><th>STS API</th><th>Who uses it</th></tr>
<tr><td><code>AssumeRole</code></td><td>IAM users or roles (same account or cross-account)</td></tr>
<tr><td><code>AssumeRoleWithSAML</code></td><td>Users authenticated through a SAML 2.0 identity provider (for example AD FS)</td></tr>
<tr><td><code>AssumeRoleWithWebIdentity</code></td><td>Users or workloads with an OIDC token (for example an external CI/CD pipeline or a pod on EKS)</td></tr>
</table>

<h3>Cross-account access: two approaches</h3>
<table>
<tr><th></th><th>Assume a role in the target account</th><th>Resource-based policy</th></tr>
<tr><td>How it works</td><td>Account B creates a role that trusts account A. The principal in A is granted <code>sts:AssumeRole</code></td><td>The resource in B (S3 bucket, KMS key, SQS queue…) has a policy that names the principal from A</td></tr>
<tr><td>Permissions during access</td><td>Only the role's permissions in B for the whole session</td><td>Keeps its permissions in account A while also reaching the resource in B</td></tr>
<tr><td>Best for</td><td>Any service; administering many accounts; third parties</td><td>Services with resource-based policies; reading in A and writing to B in the same operation</td></tr>
</table>
<p>Either way, cross-account access always requires <b>both sides to allow it</b>: the target side (trust policy or resource-based policy) and the source side (the principal's identity-based policy). If either side is missing, the request fails.</p>
<div class="box trap"><b>⚠️ Common trap</b>
<p>The question says "a Lambda function in account A must copy objects from a bucket in A to a bucket in B". If the function assumes a role in B, it loses read access to the bucket in A. The clean solution is a <b>bucket policy in B</b> that allows the function's execution role, plus an identity-based policy on that role that allows writing to bucket B.</p>
</div>

<h3>Third parties and external IDs</h3>
<p>When a SaaS company (monitoring, cost optimization, and so on) needs access to your account: <b>do not create an IAM user and hand over access keys</b>. Create a role that trusts their account and add an <code>sts:ExternalId</code> condition to the trust policy. The third party assigns a unique external ID to each customer. Its main purpose is to prevent the <b>confused deputy</b> problem: another customer of the provider tricking the provider into using your role. An external ID is not a secret; it simply signals "I am acting on behalf of this specific customer".</p>

<h3>Roles for AWS services</h3>
<ul>
<li><b>Service role</b>: a role that a service assumes to act on your behalf (a Lambda execution role, an ECS task role, an EC2 instance profile).</li>
<li><b>Service-linked role</b>: a predefined role tied to a service and managed by that service. SCPs do not affect service-linked roles.</li>
<li><code>iam:PassRole</code>: the permission to "pass" a role to a service. Restrict PassRole so that users cannot attach a highly privileged role to EC2 or Lambda and borrow its permissions.</li>
</ul>

<h3>Federation for employees (workforce)</h3>
<p><b>Federation</b> means the identities live in another system (an identity provider, IdP), and AWS trusts that IdP and issues temporary credentials through roles. You do not need to create an IAM user for each person.</p>
<table>
<tr><th>Need</th><th>Choice</th></tr>
<tr><td>Employees sign in once to many AWS accounts and applications</td><td><b>AWS IAM Identity Center</b> with permission sets; the identity source is Identity Center's built-in directory, Active Directory, or an external IdP (Okta, Microsoft Entra ID…)</td></tr>
<tr><td>One account, an existing SAML 2.0 IdP, and you want to manage the roles yourself</td><td>An IAM SAML identity provider + <code>AssumeRoleWithSAML</code></td></tr>
<tr><td>A workload outside AWS with an OIDC token</td><td>An IAM OIDC identity provider + <code>AssumeRoleWithWebIdentity</code></td></tr>
<tr><td>On-premises servers with X.509 certificates from the company PKI</td><td>IAM Roles Anywhere</td></tr>
<tr><td>Customers of web and mobile applications</td><td><b>Amazon Cognito</b> (lesson 1-7), not IAM Identity Center</td></tr>
</table>
<p>AWS recommends IAM Identity Center for centralized access management for humans. On the exam, "single sign-on", "multiple accounts", "existing corporate directory", and "least operational overhead" almost always point to Identity Center.</p>

<h3>Connecting to Active Directory: AWS Directory Service</h3>
<table>
<tr><th>Type</th><th>What it is</th><th>Choose it when</th></tr>
<tr><td><b>AWS Managed Microsoft AD</b></td><td>A real Microsoft Active Directory operated by AWS in the cloud</td><td>You need a full AD on AWS, a <b>trust</b> with the on-premises AD, or Windows workloads (FSx for Windows File Server, RDS for SQL Server)</td></tr>
<tr><td><b>AD Connector</b></td><td>A proxy that redirects sign-in requests to the on-premises domain controllers</td><td>You want to keep all identities on premises and only need AWS services to authenticate against the existing AD</td></tr>
<tr><td><b>Simple AD</b></td><td>A basic AD-compatible directory running Samba 4, small scale, low cost</td><td>Simple needs; it does not support trusts or MFA</td></tr>
</table>
<p><b>When should you federate a directory with IAM roles?</b> When the company already has an identity source (AD, an IdP) and wants to avoid duplicate accounts, revoke access as soon as an employee leaves (disabling the AD account removes AWS access), and map AD groups to roles or permission sets. On the other hand, for a few individual users with no directory, creating users in Identity Center is enough.</p>
<div class="box example"><b>🍰 Example: BanhNgon</b>
<p>BanhNgon has Active Directory in the office and 12 AWS accounts. Minh enables IAM Identity Center, connects it to AD through AD Connector, and assigns the "AD-DataTeam" group to the "DataAnalyst" permission set on the analytics accounts. Employees sign in with their company accounts and choose an account and role in the access portal. When someone leaves, IT disables the AD account and that is it.</p>
<p>The external audit partner is different: Minh creates a read-only role that trusts their account, with an external ID.</p>
</div>

<div class="box exam"><b>🎯 What the exam asks</b><ul>
<li>"third-party vendor needs access to our account" → a <b>cross-account IAM role + external ID</b>, not access keys</li>
<li>"SSO to multiple AWS accounts using corporate credentials" → <b>IAM Identity Center</b></li>
<li>"use on-premises AD identities, no directory data in the cloud" → <b>AD Connector</b></li>
<li>"trust relationship between on-premises AD and AWS" → <b>AWS Managed Microsoft AD</b></li>
<li>"mobile app users sign in with social identity providers" → <b>Amazon Cognito</b></li>
<li>"access resource in another account while keeping own permissions" → <b>resource-based policy</b></li>
<li>"temporary credentials" → <b>AWS STS</b></li>
</ul></div>
`,summary:["Role = trust policy (who can assume it) + permissions policy (what it can do); STS issues temporary credentials.","An AssumeRole session lasts 1 hour by default; the maximum session duration can be set from 1 to 12 hours; role chaining is limited to 1 hour.","Cross-account access requires both sides to allow it; assuming a role gives up the original permissions, while a resource-based policy keeps them.","Third parties: a cross-account role with an external ID to prevent the confused deputy problem, never shared access keys.","Employees across many accounts: IAM Identity Center + permission sets, with the identity source in AD or an external IdP.","AWS Managed Microsoft AD (real AD, supports trusts) · AD Connector (proxy to the on-premises AD) · Simple AD (small, no trusts, no MFA).","Application customers use Amazon Cognito, not IAM users or Identity Center."],terms:[["trust policy","the role policy that defines who can assume the role"],["assume a role","obtain a role's permissions through temporary credentials"],["temporary security credentials","credentials issued by STS that expire automatically"],["external ID","an identifier in a trust policy that prevents the confused deputy problem"],["confused deputy","an intermediary tricked into using its permissions on behalf of someone else"],["role chaining","using one role's credentials to assume another role"],["federation","trusting identities from an external identity provider"],["identity provider (IdP)","a system that manages and authenticates identities"],["permission set","a set of permissions in IAM Identity Center, deployed as a role in each account"],["service-linked role","a predefined role managed by an AWS service"],["workforce identities","the identities of an organization's employees"]]};
L.course["1-3"]={title:"Multi-account strategy: Organizations, SCPs, Control Tower, AWS RAM",goals:["Explain why workloads are split across multiple AWS accounts and organized with OUs","Use service control policies (SCPs) as guardrails and understand what SCPs cannot do","Know how AWS Control Tower sets up a landing zone and the types of controls","Share resources between accounts with AWS RAM and centralize security logs"],html:`
<h3>Why multiple accounts?</h3>
<p>An AWS account is the <b>strongest isolation boundary</b>: it separates permissions, billing, and service quotas, and limits the blast radius of an incident. Instead of one giant account that holds both dev and production, the standard architecture is many accounts managed centrally with <b>AWS Organizations</b>.</p>
<div class="box idea"><b>🧠 In plain terms</b>
<p>Each account is a separate apartment with its own lock. Organizations is the building management: it combines the bills and sets common house rules (SCPs) for each floor (OU). House rules only <b>forbid</b>; they never hand out keys: to enter a room you still need that apartment's key (an IAM policy).</p>
</div>

<h3>AWS Organizations: structure</h3>
<div class="flow"><span>Management account</span><span>Root</span><span>OUs (Security, Infrastructure, Workloads, Sandbox…)</span><span>Member accounts</span></div>
<ul>
<li><b>Management account</b>: creates the organization and pays the combined bill (consolidated billing). Keep it nearly empty and run no workloads in it.</li>
<li><b>Organizational unit (OU)</b>: a group of accounts that share policies; OUs can be nested.</li>
<li>Two modes: <b>consolidated billing</b> only, or <b>all features</b>. SCPs are available only when all features are enabled.</li>
<li><b>Delegated administrator</b>: assigns a member account (usually the Security account) to administer a service for the whole organization, for example GuardDuty, Security Hub, or Firewall Manager.</li>
</ul>

<h3>Service control policies (SCPs)</h3>
<p>SCPs set the <b>maximum permissions</b> for IAM users and roles in member accounts. Points to remember:</p>
<ul>
<li>SCPs <b>do not grant permissions</b>. IAM policies in the account are still required.</li>
<li>SCPs apply to <b>every user and role in a member account, including the root user</b> of that account.</li>
<li>SCPs <b>do not affect the management account</b> and do not affect <b>service-linked roles</b>.</li>
<li>An account has only the permissions allowed at <b>every level above it</b> (root, parent OUs, the account itself). A Deny at any level blocks the action.</li>
<li>By default, every level has the <b>FullAWSAccess</b> policy attached. The common approach is to keep it and add SCPs as a <b>deny list</b>.</li>
<li>SCPs do not apply to principals outside the organization that access your resources. To set a ceiling on the <b>resource</b> side, Organizations also offers <b>resource control policies (RCPs)</b>.</li>
</ul>
<table>
<tr><th>Requirement in the question</th><th>Example SCP</th></tr>
<tr><td>Only certain Regions may be used (data residency)</td><td>Deny all actions when <code>aws:RequestedRegion</code> is not in the list, except global services</td></tr>
<tr><td>No one may turn off CloudTrail, GuardDuty, or AWS Config</td><td>Deny <code>cloudtrail:StopLogging</code>, <code>cloudtrail:DeleteTrail</code>…</td></tr>
<tr><td>Accounts must not leave the organization</td><td>Deny <code>organizations:LeaveOrganization</code></td></tr>
<tr><td>Ban unencrypted resources or expensive instance types</td><td>Deny with the corresponding Condition</td></tr>
</table>
<div class="box trap"><b>⚠️ Common trap</b>
<p>"A member account administrator with AdministratorAccess still cannot create EC2 in Region X" → caused by an SCP. "An SCP that allows s3:* is attached to the OU, but the user still cannot read S3" → because SCPs do not grant permissions and the user has no IAM policy. "The SCP is attached to the root, but a user in the management account can still do it" → SCPs do not apply to the management account.</p>
</div>

<h3>AWS Control Tower: a ready-made landing zone</h3>
<p>Building Organizations, log accounts, SSO, and guardrails by hand for dozens of accounts takes a lot of work. <b>AWS Control Tower</b> orchestrates Organizations, IAM Identity Center, Service Catalog, and more to create a <b>landing zone</b>: a multi-account environment that follows best practices.</p>
<table>
<tr><th>Feature</th><th>Meaning</th></tr>
<tr><td><b>Landing zone</b></td><td>A ready-made multi-account environment with shared log archive and audit accounts</td></tr>
<tr><td><b>Controls (guardrails)</b></td><td><b>Preventive</b>: block in advance, implemented with SCPs (and RCPs). <b>Detective</b>: detect violations, implemented with AWS Config rules. <b>Proactive</b>: check resources before they are created, implemented with CloudFormation hooks</td></tr>
<tr><td><b>Account Factory</b></td><td>A template for creating new accounts with a standard configuration that applies controls automatically</td></tr>
<tr><td><b>Dashboard</b></td><td>An overall view of accounts, controls, and non-compliant resources</td></tr>
</table>
<p>Choose Control Tower when the question says "set up and govern a secure multi-account environment", "least operational overhead", or "new accounts must be provisioned with guardrails automatically". If you only need a few SCPs in an existing organization, use Organizations directly.</p>

<h3>Sharing resources: AWS RAM</h3>
<p><b>AWS Resource Access Manager (AWS RAM)</b> shares resources with other accounts, with an entire OU, or with the whole organization, without creating copies in each account. Commonly shared resources: <b>VPC subnets</b> (VPC sharing), <b>transit gateways</b>, Route 53 Resolver rules, License Manager configurations, Aurora DB clusters, and prefix lists.</p>
<ul>
<li>Sharing within the organization (after you enable this feature) <b>requires no invitation</b>; when you share with an account outside the organization, the recipient must accept an invitation.</li>
<li>AWS RAM has no additional charge.</li>
<li>VPC sharing: the network account owns the VPC and subnets; application accounts create EC2 and RDS resources in the shared subnets. The network is centralized while resources stay in separate accounts.</li>
</ul>

<h3>Centralizing logs and identities</h3>
<ul>
<li>A CloudTrail <b>organization trail</b>: one trail that records events for the management account and every member account and delivers them to an S3 bucket in the log account. Member accounts cannot modify this trail.</li>
<li><b>AWS Config aggregator</b>: collects configuration and compliance data from multiple accounts and Regions.</li>
<li><b>IAM Identity Center</b>: one place to grant employees access to every account (lesson 1-2).</li>
<li>The <code>aws:PrincipalOrgID</code> condition in resource-based policies: only principals in your organization can access the resource, without listing each account ID.</li>
</ul>

<h3>Global infrastructure from a security perspective</h3>
<ul>
<li>Each <b>Region</b> has at least three physically separate <b>Availability Zones</b>. Data in a Region stays in that Region until you actively copy it.</li>
<li><b>Data residency</b> (data must stay within a country or area): choose the right Region and use SCPs to block other Regions.</li>
<li>IAM, Organizations, CloudFront, and Route 53 are <b>global</b> services; most other services are <b>regional</b>, so policies, KMS keys, security groups, and ACM certificates are all tied to a Region.</li>
</ul>
<div class="box example"><b>🍰 Example: BanhNgon</b>
<p>Minh uses Control Tower to set up a landing zone: a Security OU (Log Archive and Audit accounts), a Workloads OU (Prod, Staging), and a Sandbox OU. An SCP at the root blocks every Region except Singapore and forbids turning off CloudTrail. The Sandbox OU has an additional SCP that bans large instance types. When a new team needs an account, they order it through Account Factory, and a few minutes later the account already has guardrails, logging, and SSO.</p>
</div>

<div class="box exam"><b>🎯 What the exam asks</b><ul>
<li>"restrict all accounts to specific Regions / prevent disabling CloudTrail" → <b>SCP</b></li>
<li>"centrally limit permissions, even for account administrators" → <b>SCP</b> (IAM policies are not enough)</li>
<li>"set up multi-account environment with guardrails quickly" → <b>AWS Control Tower</b></li>
<li>"share subnets / transit gateway across accounts" → <b>AWS RAM</b></li>
<li>"single audit trail for all accounts" → a CloudTrail <b>organization trail</b></li>
<li>"allow access only from accounts in our organization" → the <code>aws:PrincipalOrgID</code> condition</li>
<li>"consolidated billing, volume discounts" → <b>AWS Organizations</b></li>
</ul></div>
`,summary:["An account is the strongest isolation boundary; split workloads by account and manage them with AWS Organizations.","SCPs set a permissions ceiling for member accounts (including their root users), grant nothing, and do not apply to the management account or service-linked roles.","SCPs exist only when the organization enables all features; the common approach is a deny list alongside FullAWSAccess.","Control Tower sets up a landing zone; controls are preventive (SCPs), detective (AWS Config rules), or proactive (CloudFormation hooks); Account Factory creates standard accounts.","AWS RAM shares subnets, transit gateways, and more with accounts, OUs, or the whole organization; no invitation is needed within the organization.","Centralize logs with an organization trail and an AWS Config aggregator; use aws:PrincipalOrgID to restrict access to the organization.","Data residency: choose the Region and use SCPs with aws:RequestedRegion to block other Regions."],terms:[["management account","the account that creates and manages the organization and pays the combined bill"],["organizational unit (OU)","a group of accounts in an organization that share policies"],["service control policy (SCP)","a policy that sets the maximum permissions for member accounts"],["guardrail","a governance rule applied to many accounts"],["landing zone","a ready-made multi-account environment that follows best practices"],["preventive control","a control that blocks non-compliant actions in advance"],["detective control","a control that detects non-compliant resources"],["delegated administrator","a member account assigned to administer a service for the whole organization"],["blast radius","the scope of impact when an incident occurs"],["data residency","the requirement that data stay within a geographic area"],["resource share","a resource sharing package in AWS RAM"]]};
L.course["1-4"]={title:"VPC network security: subnets, route tables, security groups, network ACLs, NAT",goals:["Design a multi-tier VPC with public and private subnets","Distinguish security groups (stateful) from network ACLs (stateless) and know which to use for which requirement","Choose the right path to the internet for private subnets: NAT gateway, egress-only internet gateway, VPC endpoint","Administer EC2 securely without opening SSH: Session Manager; monitor traffic with VPC Flow Logs"],html:`
<h3>Network segmentation: public and private subnets</h3>
<p>A subnet is <b>public</b> when its route table has a <code>0.0.0.0/0</code> route that points to an <b>internet gateway (IGW)</b>. Without that route, it is <b>private</b>. The difference lies in the <b>route table</b>, not in the name or the security group.</p>
<div class="flow"><span>Internet</span><span>Public subnet: ALB, NAT gateway</span><span>Private subnet: application (EC2, ECS)</span><span>Private subnet: database (RDS)</span></div>
<p>The standard three-tier architecture: only the load balancer is in public subnets; the application and the database are in private subnets, spread across at least two Availability Zones. Resources in private subnets have no public IP addresses, so the internet cannot initiate connections to them.</p>
<div class="box idea"><b>🧠 In plain terms</b>
<p>A VPC is a fenced factory compound. A public subnet is the reception area with a gate to the main road (the internet gateway). A private subnet is the workshop inside, with no gate to the road. A <b>security group</b> is a guard at the door of each room who remembers the faces of people who came in so they can leave. A <b>network ACL</b> is a barrier at the start of each row of buildings that checks both incoming and outgoing traffic against a numbered list and remembers no one.</p>
</div>

<h3>Security groups and network ACLs</h3>
<table>
<tr><th></th><th>Security group</th><th>Network ACL (NACL)</th></tr>
<tr><td>Applied at</td><td>The network interface of a resource (EC2, RDS, ALB…)</td><td>The subnet</td></tr>
<tr><td>State</td><td><b>Stateful</b>: return traffic is automatically allowed</td><td><b>Stateless</b>: rules are needed for both directions</td></tr>
<tr><td>Rule types</td><td>Allow rules only</td><td>Each rule is <b>allow or deny</b></td></tr>
<tr><td>Evaluation</td><td>All rules are evaluated</td><td>In order, starting with the <b>lowest rule number</b>, stopping at the first match</td></tr>
<tr><td>Default</td><td>New group: no inbound rules, all outbound allowed</td><td>The default NACL allows everything; a custom NACL denies everything until you add rules</td></tr>
<tr><td>Source in a rule</td><td>CIDR, prefix list, or <b>another security group</b></td><td>CIDR only</td></tr>
</table>
<ul>
<li><b>Security group referencing</b>: the database SG's inbound rule names the application tier's SG as the source, on port 3306. Application instances can scale freely with no IP addresses to update.</li>
<li><b>Blocking a specific IP address or range</b>: security groups cannot have deny rules, so use a <b>NACL</b> (or AWS WAF at the HTTP layer).</li>
<li>With NACLs, remember <b>ephemeral ports</b>: responses go out through a temporary port range that must be allowed in the outbound direction.</li>
</ul>
<div class="box trap"><b>⚠️ Common trap</b>
<p>"Port 443 is open inbound on both the security group and the NACL, but clients still time out" → the NACL is stateless and lacks an outbound rule for the ephemeral ports. "An attacking IP address must be blocked immediately" → add a deny rule to the NACL with a lower number than the allow rule; changing the security group cannot do this.</p>
</div>

<h3>Paths to the internet for private subnets</h3>
<table>
<tr><th>Requirement</th><th>Solution</th></tr>
<tr><td>Private instances need to download patches or call external APIs (IPv4) without letting the internet connect in</td><td><b>NAT gateway</b>: placed in a public subnet with an Elastic IP address; the private subnet's <code>0.0.0.0/0</code> route points to it</td></tr>
<tr><td>The same, but with IPv6</td><td><b>Egress-only internet gateway</b></td></tr>
<tr><td>Only AWS services are needed (S3, DynamoDB, SQS, ECR…)</td><td><b>VPC endpoint</b> (lesson 1-5): no internet path and no NAT needed</td></tr>
<tr><td>Self-managed and cheaper for small environments</td><td>NAT instance: you patch it and handle redundancy yourself; rarely the answer when the question requires "managed" or "highly available"</td></tr>
</table>
<p>A zonal NAT gateway is created in <b>a specific Availability Zone</b> and has redundancy within that AZ. To survive an AZ failure, create <b>one NAT gateway per AZ</b> and have each AZ's private subnets use the NAT gateway in the same AZ. AWS now also offers a <b>regional NAT gateway</b>, which is highly available across multiple AZs on its own. A NAT gateway lets instances connect out, but external services <b>cannot initiate connections in</b>.</p>

<h3>Administering EC2 without opening SSH</h3>
<ul>
<li><b>Bastion host</b> (jump box): an EC2 instance in a public subnet whose SG allows only the corporate IP range on port 22; the private instances' SG allows only the bastion's SG. You must patch it and manage keys yourself.</li>
<li>AWS Systems Manager <b>Session Manager</b>: shell access through the SSM Agent and IAM, with <b>no inbound ports, no bastion host, and no SSH keys to manage</b>; sessions can be logged to CloudTrail, S3, and CloudWatch Logs. This is the answer when the question says "no open inbound ports", "audit all sessions", or "least operational overhead".</li>
<li><b>EC2 Instance Connect Endpoint</b>: SSH or RDP to private instances without public IP addresses.</li>
</ul>

<h3>Seeing the traffic: VPC Flow Logs and more</h3>
<ul>
<li><b>VPC Flow Logs</b> capture information about IP traffic to and from network interfaces (source, destination, port, ACCEPT or REJECT), not packet contents. Enable them at the VPC, subnet, or network interface level, and send them to CloudWatch Logs, Amazon S3, or Amazon Data Firehose.</li>
<li>To see <b>packet contents</b> for deep analysis: <b>Traffic Mirroring</b>.</li>
<li>To check "can A reach B" based on configuration: <b>Reachability Analyzer</b>.</li>
<li>The flow log shows inbound REJECT but the security group allows the traffic → suspect the NACL.</li>
</ul>

<h3>Connecting VPCs</h3>
<ul>
<li><b>VPC peering</b>: a private connection between two VPCs (different accounts and different Regions both work); the CIDRs must not overlap. Peering <b>does not support transitive routing</b>: A peered with B and B peered with C does not mean A can reach C.</li>
<li><b>AWS Transit Gateway</b>: a central hub that connects many VPCs and on-premises networks; transit gateway route tables separate environments (prod cannot see dev).</li>
<li><b>AWS PrivateLink</b>: exposes only one specific service to another VPC without connecting the two networks (lesson 1-5).</li>
</ul>
<div class="box example"><b>🍰 Example: BanhNgon</b>
<p>BanhNgon's production VPC has three pairs of subnets across three AZs. The ALB in the public subnets receives HTTPS from customers. ECS tasks in the private subnets accept traffic only from the ALB's SG. Aurora in the database subnets accepts port 3306 only from the ECS SG. Engineers who need to access a machine use Session Manager, and no port 22 is open anywhere. When a foreign IP range keeps scanning ports, Minh adds a deny rule to the NACL of the public subnets.</p>
</div>

<div class="box exam"><b>🎯 What the exam asks</b><ul>
<li>"block a specific IP address / CIDR" → a <b>network ACL</b> deny rule (or an AWS WAF IP set for HTTP)</li>
<li>"allow only the application tier to reach the database" → the DB SG references the <b>application tier's SG</b></li>
<li>"private instances need outbound internet for patches, highly available" → <b>a NAT gateway in each AZ</b></li>
<li>"IPv6 outbound only" → <b>egress-only internet gateway</b></li>
<li>"administer instances without SSH keys or open ports" → <b>Systems Manager Session Manager</b></li>
<li>"capture IP traffic metadata for analysis" → <b>VPC Flow Logs</b></li>
<li>"database must not be reachable from the internet" → a <b>private subnet</b> with no public IP address</li>
</ul></div>
`,summary:["The route table decides whether a subnet is public or private: a route to an internet gateway makes it public.","Security groups: stateful, allow rules only, can reference other security groups.","Network ACLs: stateless, allow and deny rules, evaluated by rule number from lowest to highest; use them to block specific IP addresses.","A NAT gateway lets private subnets reach the internet (IPv4); for high availability, use one NAT gateway per AZ or a regional NAT gateway.","If only AWS services are needed, use VPC endpoints instead of NAT.","Session Manager: no inbound ports, no bastion host, no SSH keys, and session logging.","VPC Flow Logs record IP traffic metadata to CloudWatch Logs, S3, or Data Firehose; VPC peering is not transitive."],terms:[["public subnet","a subnet with a route to an internet gateway"],["private subnet","a subnet with no direct route to the internet"],["stateful","remembers connections: return traffic is automatically allowed"],["stateless","does not remember connections: rules are needed for both directions"],["network segmentation","dividing a network into separate tiers"],["NAT gateway","a managed NAT gateway that lets private subnets reach the internet"],["egress-only internet gateway","a gateway that allows only outbound IPv6 traffic, not inbound"],["bastion host","an intermediate machine in a public subnet used to SSH into private machines"],["ephemeral ports","the temporary port range that clients use to receive responses"],["transitive peering","passing through an intermediate VPC (not supported by peering)"],["VPC Flow Logs","logs of IP traffic metadata for network interfaces"]]};
L.course["1-5"]={title:"Service endpoints, AWS PrivateLink, and secure external connectivity (VPN, Direct Connect)",goals:["Distinguish gateway endpoints from interface endpoints, and write endpoint policies and the matching bucket policies","Use AWS PrivateLink to expose a service to other VPCs without connecting networks","Choose between Site-to-Site VPN, Client VPN, and Direct Connect based on security requirements","Know how to encrypt traffic over Direct Connect"],html:`
<h3>What is an AWS service endpoint?</h3>
<p>Every AWS service has an <b>endpoint</b>: the address that the SDK and CLI call, for example <code>s3.ap-southeast-1.amazonaws.com</code>. By default it is a <b>public</b> endpoint: an EC2 instance in a private subnet that wants to call S3 must go through a NAT gateway to the internet. A <b>VPC endpoint</b> creates a private path from the VPC to the service, and the traffic stays within the AWS network.</p>
<div class="box idea"><b>🧠 In plain terms</b>
<p>Without a VPC endpoint: a worker in the workshop who wants to visit the company's own S3 warehouse must go out onto the main road and around. With a VPC endpoint: an internal door opens from the workshop directly into the warehouse.</p>
</div>

<h3>Gateway endpoints and interface endpoints</h3>
<table>
<tr><th></th><th>Gateway endpoint</th><th>Interface endpoint (AWS PrivateLink)</th></tr>
<tr><td>Services</td><td>Only <b>Amazon S3</b> and <b>DynamoDB</b></td><td>Most AWS services (SQS, SNS, KMS, Secrets Manager, ECR, Systems Manager, even S3…), partner services, and your own services</td></tr>
<tr><td>Mechanism</td><td>Adds a route to the route table (the destination is the service's prefix list); does not use PrivateLink</td><td>A network interface with a private IP address in your subnet, with a security group attached</td></tr>
<tr><td>Cost</td><td><b>No additional charge</b></td><td>Charged per hour and per GB of data</td></tr>
<tr><td>Access from on premises (over VPN or Direct Connect) or other VPCs</td><td>No</td><td>Yes</td></tr>
</table>
<p>Selection rule: S3 or DynamoDB from inside the VPC at the lowest cost → <b>gateway endpoint</b>. Other services, or S3 called from on premises over a private connection → <b>interface endpoint</b>.</p>

<h3>Tightening permissions around endpoints</h3>
<ul>
<li><b>Endpoint policy</b>: a policy attached to the endpoint that limits what can pass through it (for example, only the company's buckets, blocking data from being pushed to unknown buckets).</li>
<li><b>Bucket policy with <code>aws:SourceVpce</code></b>: deny every request that does not come through the specified VPC endpoint. This is how you make "a bucket accessible only from a VPC".</li>
<li>The interface endpoint's security group: allow port 443 only from the subnets that need it.</li>
</ul>
<div class="box trap"><b>⚠️ Common trap</b>
<p>Requests through a gateway endpoint carry private IP addresses, so a bucket policy that filters by <code>aws:SourceIp</code> (public IP addresses) no longer matches; use <code>aws:SourceVpce</code> or <code>aws:SourceVpc</code> instead. And a VPC endpoint does not replace IAM: the principal still needs permissions.</p>
</div>

<h3>AWS PrivateLink: expose one service, not the whole network</h3>
<p>The provider places the service behind a <b>Network Load Balancer</b> and creates an <b>endpoint service</b>. The consumer creates an interface endpoint in its own VPC. Traffic flows one way from the consumer to the service, stays within the AWS network, does not cross the public internet, and <b>overlapping CIDRs on the two sides are not a problem</b>.</p>
<table>
<tr><th>Requirement</th><th>Choose</th></tr>
<tr><td>Two VPCs need full two-way communication</td><td>VPC peering</td></tr>
<tr><td>Many VPCs and on premises, with centralized routing</td><td>Transit Gateway</td></tr>
<tr><td>Let customers or other VPCs call only <b>one application</b> without exposing the rest of the network</td><td><b>AWS PrivateLink</b></td></tr>
</table>

<h3>Connecting from on premises: VPN</h3>
<ul>
<li><b>AWS Site-to-Site VPN</b>: an IPsec tunnel over the internet between a <b>customer gateway</b> (the device on your side) and a <b>virtual private gateway</b> or transit gateway on the AWS side. Each connection has <b>two tunnels</b> for redundancy. Quick to set up and encrypted by default, but the quality depends on the internet.</li>
<li><b>AWS Client VPN</b>: a managed VPN service for <b>individual users</b> (laptops of remote employees), using an OpenVPN-based client, with authentication through Active Directory, SAML, or certificates.</li>
</ul>

<h3>Connecting from on premises: AWS Direct Connect</h3>
<p><b>Direct Connect</b> is a private physical connection from the data center to AWS: consistent bandwidth with no internet path. But remember two points for the exam:</p>
<ul>
<li>Direct Connect <b>does not encrypt traffic by default</b>. A private line does not mean the traffic is encrypted.</li>
<li>Setting up a new connection takes a long time (working with a network provider), so when the question says "needed now", VPN is the answer.</li>
</ul>
<table>
<tr><th>Requirement</th><th>Solution</th></tr>
<tr><td>Encryption over a private line with consistent bandwidth</td><td><b>Site-to-Site VPN over Direct Connect</b> (IPsec)</td></tr>
<tr><td>Layer 2 encryption on a high-speed dedicated connection</td><td><b>MACsec</b> (dedicated 10 Gbps, 100 Gbps, and 400 Gbps connections at selected locations)</td></tr>
<tr><td>Low-cost backup for Direct Connect</td><td>Site-to-Site VPN over the internet as the backup path</td></tr>
<tr><td>A private, encrypted connection needed within days</td><td>Site-to-Site VPN</td></tr>
</table>

<h3>Centralized traffic control: AWS Network Firewall</h3>
<p>Security groups and NACLs filter only by IP address, port, and protocol. <b>AWS Network Firewall</b> is a managed, stateful firewall with intrusion detection and prevention (IDS/IPS) for VPCs: it supports Suricata-compatible rules and <b>domain name filtering</b> (for example, allowing outbound traffic only to domains on an allow list). It is usually placed in an <b>inspection VPC</b> behind a transit gateway so that all inbound and outbound traffic passes through it.</p>
<div class="box example"><b>🍰 Example: BanhNgon</b>
<p>BanhNgon's ECS tasks in private subnets read cake photos from S3 and fetch secrets from Secrets Manager. Minh creates a gateway endpoint for S3 (free) and interface endpoints for Secrets Manager, ECR, and CloudWatch Logs; the bucket policy denies every request that does not come through that endpoint. The warehouse in Binh Duong connects to AWS with Direct Connect, with a Site-to-Site VPN running over it because order data must be encrypted in transit; a VPN over the internet serves as the backup path.</p>
</div>

<div class="box exam"><b>🎯 What the exam asks</b><ul>
<li>"access S3 / DynamoDB privately from a VPC, most cost-effective" → <b>gateway endpoint</b></li>
<li>"private access to SQS, KMS, Secrets Manager… without internet" → <b>interface endpoint</b></li>
<li>"bucket accessible only from a specific VPC" → a bucket policy with <code>aws:SourceVpce</code></li>
<li>"expose a service to other VPCs / customers, overlapping CIDRs" → <b>AWS PrivateLink</b> + NLB</li>
<li>"encrypt traffic over Direct Connect" → <b>VPN over Direct Connect</b> or <b>MACsec</b></li>
<li>"remote employees connect securely to VPC" → <b>AWS Client VPN</b></li>
<li>"filter outbound traffic by domain name / IPS" → <b>AWS Network Firewall</b></li>
</ul></div>
`,summary:["A VPC endpoint lets a VPC call AWS services without going to the internet and without a NAT gateway.","Gateway endpoint: only S3 and DynamoDB, uses the route table, no additional charge.","Interface endpoint (PrivateLink): a network interface with a private IP address and a security group, usable from on premises.","Restrict a bucket to a VPC with aws:SourceVpce; restrict the destinations reachable through an endpoint with an endpoint policy.","PrivateLink exposes one service behind an NLB to other VPCs without connecting networks, even with overlapping CIDRs.","Site-to-Site VPN: IPsec over the internet with two tunnels per connection; Client VPN is for remote users.","Direct Connect is not encrypted by default: add a VPN over Direct Connect or MACsec."],terms:[["service endpoint","the address used to call an AWS service's API"],["gateway endpoint","a VPC endpoint that uses the route table, for S3 and DynamoDB"],["interface endpoint","a VPC endpoint that is a network interface with a private IP address (PrivateLink)"],["endpoint policy","a policy attached to a VPC endpoint to restrict access through it"],["endpoint service","your own service exposed through PrivateLink, behind an NLB"],["customer gateway","the VPN device or configuration on the on-premises side"],["virtual private gateway","the AWS-side VPN endpoint attached to a VPC"],["encryption in transit","encrypting data while it is transmitted"],["MACsec","a layer 2 encryption standard used on dedicated Direct Connect connections"],["inspection VPC","a central VPC that hosts firewalls to inspect traffic"]]};
L.course["1-6"]={title:"Defending against external attacks: AWS Shield, AWS WAF, CloudFront, Firewall Manager",goals:["Identify external threat vectors (DDoS, SQL injection, XSS, bots) and the network layers they target","Choose correctly between Shield Standard, Shield Advanced, AWS WAF, and Network Firewall","Use CloudFront to protect the origin: OAC, signed URLs and signed cookies, geo restriction","Manage rules centrally across many accounts with AWS Firewall Manager"],html:`
<h3>Threat vectors and the layers they attack</h3>
<table>
<tr><th>Attack</th><th>Layer</th><th>Main defense on AWS</th></tr>
<tr><td>Volumetric DDoS (SYN flood, UDP reflection)</td><td>Layers 3 and 4</td><td><b>AWS Shield</b>, CloudFront, Route 53, Global Accelerator, Elastic Load Balancing</td></tr>
<tr><td>HTTP flood, scraping bots</td><td>Layer 7</td><td><b>AWS WAF</b> rate-based rules, Bot Control; Shield Advanced</td></tr>
<tr><td>SQL injection, cross-site scripting (XSS)</td><td>Layer 7</td><td><b>AWS WAF</b> managed rules</td></tr>
<tr><td>Access from countries that are not allowed</td><td>Layer 7</td><td>CloudFront geo restriction or WAF geo match</td></tr>
<tr><td>Malware calling back to a command-and-control server, outbound traffic to unknown domains</td><td>Layers 3 to 7</td><td><b>AWS Network Firewall</b>, with detection by GuardDuty</td></tr>
</table>
<div class="box idea"><b>🧠 In plain terms</b>
<p>Shield is a flood levee: it holds back a huge volume of water. WAF is a ticket inspector: it reads each HTTP request and turns away the ones with bad content. One deals with <b>volume</b>, the other with <b>content</b>.</p>
</div>

<h3>AWS Shield</h3>
<table>
<tr><th></th><th>Shield Standard</th><th>Shield Advanced</th></tr>
<tr><td>Cost</td><td>Automatic for every AWS customer, <b>at no additional charge</b></td><td>Paid subscription</td></tr>
<tr><td>Protection</td><td>Common DDoS attacks at the network and transport layers</td><td>Enhanced detection and mitigation for the resources you register: CloudFront distributions, Route 53 hosted zones, Global Accelerator, Application Load Balancers, Classic Load Balancers, Elastic IP addresses (EC2, Network Load Balancer)</td></tr>
<tr><td>Extras</td><td></td><td>Support from the AWS DDoS response team, cost protection when an attack scales up your resources, detailed reports</td></tr>
</table>
<p>In the exam: "sophisticated / large-scale DDoS", "access to DDoS experts", "protection against scaling charges during an attack" → Shield Advanced. Shield Advanced does not protect everything automatically: you must add each resource to its protection.</p>

<h3>AWS WAF</h3>
<p><b>AWS WAF</b> is a web application firewall that filters HTTP(S) requests with a <b>web ACL</b> made of rules. WAF can be associated with: <b>CloudFront distributions, Application Load Balancers, Amazon API Gateway REST APIs, AWS AppSync GraphQL APIs, Amazon Cognito user pools</b>, App Runner, Verified Access, and Amplify. WAF <b>cannot be associated directly with a Network Load Balancer or EC2</b>.</p>
<ul>
<li><b>Managed rule groups</b>: prebuilt rule sets from AWS and partners (SQL injection, XSS, IP addresses with a bad reputation, common vulnerabilities). The least operational effort.</li>
<li><b>Rate-based rules</b>: count requests and limit a source that sends too fast. Used against HTTP floods and login brute force.</li>
<li><b>IP sets, geo match</b>: allow or block by IP address or by country.</li>
<li>Actions: Allow, Block, Count (try a rule out before really blocking), CAPTCHA, Challenge.</li>
</ul>
<div class="box trap"><b>⚠️ Common trap</b>
<p>An application behind a <b>Network Load Balancer</b> needs WAF? It cannot be associated directly. The solution: put CloudFront or an ALB in front and associate WAF with that. Also, WAF does not stop layer 3 and 4 DDoS, and Shield does not filter SQL injection.</p>
</div>

<h3>Amazon CloudFront as the front shield</h3>
<ul>
<li>CloudFront receives traffic at the edge, absorbs attacks far from the origin, includes Shield Standard, and can have WAF associated.</li>
<li><b>Origin access control (OAC)</b>: the S3 bucket stays private, and the bucket policy lets only the CloudFront distribution read. Users cannot go straight to S3. OAC is the approach AWS recommends, replacing the older origin access identity (OAI); OAC also supports objects encrypted with SSE-KMS.</li>
<li>When the origin is an ALB: restrict the ALB's security group to the <b>CloudFront managed prefix list</b> and check a secret custom header, so that no one can bypass CloudFront.</li>
<li><b>Signed URLs</b>: restrict access to <b>individual files</b> (for example, an installer). <b>Signed cookies</b>: grant access to <b>many files</b> (for example, an entire HLS video) without changing the URLs.</li>
<li><b>Geo restriction</b> (geo blocking): blocks users in certain countries, applied to the whole distribution.</li>
<li><b>Field-level encryption</b>: encrypts specific sensitive fields (card numbers) right at the edge, so only the service with the private key can decrypt them.</li>
<li>A viewer protocol policy of "Redirect HTTP to HTTPS" enforces encryption in transit.</li>
</ul>

<h3>AWS Firewall Manager</h3>
<p>With dozens of accounts, configuring WAF in each one is not practical. <b>AWS Firewall Manager</b> centrally manages policies for <b>AWS WAF, Shield Advanced, security groups, Network Firewall, and Route 53 Resolver DNS Firewall</b> across the whole organization and <b>applies them automatically to new resources</b>. Requirements: the accounts belong to <b>AWS Organizations</b>, there is a Firewall Manager administrator account, and <b>AWS Config</b> is enabled.</p>

<h3>Putting it together: a standard DDoS-resilient architecture</h3>
<div class="flow"><span>Route 53</span><span>CloudFront + WAF + Shield</span><span>ALB (public subnet)</span><span>Auto Scaling in private subnets</span><span>Private database</span></div>
<ul>
<li>Reduce the attack surface: only CloudFront and the ALB are exposed to the internet.</li>
<li>Scale to absorb: Auto Scaling and edge services.</li>
<li>Filter at the edge: WAF on CloudFront blocks bad requests before they reach the origin.</li>
</ul>
<div class="box example"><b>🍰 Example: BanhNgon</b>
<p>During the Mid-Autumn Festival, BanhNgon's cake ordering site is hit by a botnet sending tens of thousands of login requests per minute. Minh associates a web ACL with CloudFront: managed rules against SQL injection, a rate-based rule for the /login path, and a geo match that allows only Vietnam. The cake photos are in a private S3 bucket behind OAC. Because holiday revenue is very large, the company subscribes to Shield Advanced for CloudFront and the ALB, and uses Firewall Manager so that every new ALB in every account automatically gets the standard web ACL.</p>
</div>

<div class="box exam"><b>🎯 What the exam asks</b><ul>
<li>"SQL injection / cross-site scripting" → <b>AWS WAF</b></li>
<li>"block IPs that send too many requests" → a WAF <b>rate-based rule</b></li>
<li>"DDoS protection with 24/7 expert support and cost protection" → <b>Shield Advanced</b></li>
<li>"users must not bypass CloudFront to reach S3" → <b>OAC</b> + bucket policy</li>
<li>"paid content, many files, URLs unchanged" → <b>signed cookies</b>; "one file" → <b>signed URL</b></li>
<li>"block access from specific countries" → CloudFront <b>geo restriction</b> or WAF geo match</li>
<li>"apply WAF rules across all accounts automatically" → <b>AWS Firewall Manager</b></li>
</ul></div>
`,summary:["Layer 3 and 4 DDoS → Shield; HTTP content attacks (SQL injection, XSS, HTTP flood) → AWS WAF.","Shield Standard is automatic and at no additional charge; Shield Advanced is paid and gives enhanced protection to registered resources.","WAF is associated with CloudFront, ALB, API Gateway REST APIs, AppSync, and Cognito user pools; not directly with an NLB.","Rate-based rules limit sources that send requests too fast; managed rule groups reduce operational effort.","CloudFront + OAC keeps S3 private; signed URLs for individual files, signed cookies for many files.","Firewall Manager applies WAF, Shield Advanced, security group, and Network Firewall policies across the organization; it requires Organizations and AWS Config."],terms:[["DDoS","distributed denial-of-service attack"],["SQL injection","inserting malicious SQL statements through input data"],["cross-site scripting (XSS)","injecting malicious scripts into a web page"],["web ACL","a set of AWS WAF rules associated with a resource"],["rate-based rule","a rule that limits based on request rate"],["managed rule group","a prebuilt WAF rule set maintained by AWS or a partner"],["origin access control (OAC)","the mechanism that lets only CloudFront read an S3 origin"],["signed URL","a signed URL that limits access to one file for a period of time"],["geo restriction","blocking access by country"],["attack surface","what is exposed to attackers"]]};
L.course["1-7"]={title:"Application security: Amazon Cognito, Secrets Manager, Parameter Store, API authentication",goals:["Distinguish Cognito user pools from identity pools and fit them into web and mobile architectures","Choose between AWS Secrets Manager and Parameter Store for credentials and configuration","Eliminate hard-coded credentials: IAM roles for compute, IAM database authentication","Choose an access control mechanism for Amazon API Gateway and Application Load Balancer"],html:`
<h3>Two different identity problems</h3>
<p>Lesson 1-2 covered <b>employees</b> accessing AWS. This lesson covers the application's <b>end users</b> (customers ordering cakes) and <b>the application itself</b> when it needs a database password or an API key. Two principles run throughout: do not create IAM users for customers, and do not keep secrets in code.</p>

<h3>Amazon Cognito: user pools and identity pools</h3>
<table>
<tr><th></th><th>User pool</th><th>Identity pool</th></tr>
<tr><td>What it is</td><td>A user directory: sign-up, sign-in, MFA, password reset</td><td>Exchanges a trusted token for <b>temporary AWS credentials</b></td></tr>
<tr><td>Returns</td><td>JWT tokens (ID token, access token)</td><td>Temporary credentials with limited permissions, tied to an IAM role</td></tr>
<tr><td>Answers the question</td><td>"Who are you?" (authentication)</td><td>"Which AWS services may you call?" (authorization to AWS)</td></tr>
<tr><td>Identity sources</td><td>Direct sign-in, social providers (Google, Apple…), corporate SAML and OIDC IdPs</td><td>User pools, social providers, SAML, OIDC; also supports unauthenticated guests</td></tr>
</table>
<div class="flow"><span>The user signs in</span><span>The user pool returns a JWT</span><span>API Gateway / ALB validates the JWT</span></div>
<div class="flow"><span>The app has a JWT</span><span>The identity pool exchanges it for temporary credentials</span><span>The app calls S3 / DynamoDB directly</span></div>
<div class="box idea"><b>🧠 In plain terms</b>
<p>A user pool is the membership card desk. An identity pool is the desk that exchanges a membership card for a temporary locker key (AWS credentials). If you only need to know who the customer is to call your API → a user pool is enough. If the phone app needs to upload directly to S3 → add an identity pool.</p>
</div>

<h3>Access control for APIs and load balancers</h3>
<table>
<tr><th>API Gateway mechanism</th><th>Use when</th></tr>
<tr><td><b>Cognito user pool authorizer</b></td><td>Users sign in through Cognito; the least code</td></tr>
<tr><td><b>Lambda authorizer</b></td><td>Custom authentication logic, third-party tokens, checks on arbitrary headers</td></tr>
<tr><td><b>IAM authorization</b> (SigV4)</td><td>The caller is a workload or user with AWS credentials; cross-account calls between internal services</td></tr>
<tr><td><b>Resource policy</b></td><td>Restrict by account, IP range, or VPC endpoint (private APIs)</td></tr>
<tr><td><b>Usage plan + API key</b></td><td>Metering and throttling per customer; <b>not an authentication mechanism</b></td></tr>
</table>
<p>An <b>Application Load Balancer</b> can also authenticate users itself on an HTTPS listener: through a Cognito user pool or any OIDC-compliant IdP. The application behind it does not need sign-in code.</p>

<h3>Application secrets: Secrets Manager and Parameter Store</h3>
<table>
<tr><th></th><th>AWS Secrets Manager</th><th>Parameter Store (AWS Systems Manager)</th></tr>
<tr><td>Designed for</td><td>Secrets: database passwords, API keys, OAuth tokens</td><td>Configuration data as parameters, organized hierarchically; has a SecureString type encrypted with KMS</td></tr>
<tr><td><b>Automatic rotation</b></td><td><b>Yes</b>: on a schedule, with managed rotation or a Lambda function</td><td>Not built in</td></tr>
<tr><td>Replication to other Regions</td><td>Yes (multi-Region secrets)</td><td>Not built in</td></tr>
<tr><td>Cross-account sharing</td><td>Through the secret's resource-based policy</td><td>More limited</td></tr>
<tr><td>Cost</td><td>Charged per secret and per API call</td><td>Standard parameters at no additional charge</td></tr>
</table>
<p>Rule: when you need <b>automatic rotation</b> (especially credentials for RDS, Aurora, Redshift, DocumentDB) → Secrets Manager. When you only need to store configuration and a few encrypted values at the lowest cost → Parameter Store. Both encrypt with AWS KMS and control access with IAM.</p>
<div class="box trap"><b>⚠️ Common trap</b>
<p>Storing a database password in Lambda environment variables, in EC2 user data, in an AMI, or in a file on S3 does not meet a "securely store and rotate" requirement. Environment variables encrypted with KMS still do not rotate automatically.</p>
</div>

<h3>Better than a secret: no secret at all</h3>
<ul>
<li><b>IAM roles for compute</b>: instance profiles (EC2), task roles (ECS), execution roles (Lambda), IAM roles for service accounts or Pod Identity (EKS). The credentials are temporary and AWS rotates them automatically; no access keys sit in the code.</li>
<li><b>IAM database authentication</b> for RDS and Aurora (MariaDB, MySQL, PostgreSQL): the application uses a role to request an <b>authentication token that is valid for 15 minutes</b> instead of a password; no user credentials need to be stored in the database.</li>
<li><b>RDS Proxy</b>: pools connections (useful with Lambda), gets credentials from Secrets Manager, and can enforce IAM authentication.</li>
<li><b>IMDSv2</b>: version 2 of the EC2 instance metadata service uses session-oriented requests (with a token), which reduces the risk of attackers exploiting SSRF vulnerabilities to obtain the role's credentials. Require IMDSv2.</li>
</ul>

<h3>Secure application configuration</h3>
<ul>
<li>Separate configuration from code: Parameter Store or AWS AppConfig; reference secrets from ECS task definitions or CloudFormation templates instead of writing the values.</li>
<li>Limit who can read a secret with IAM policies and the secret's resource policy; encrypt with a customer managed key if you need separate control and cross-account sharing.</li>
<li>Call Secrets Manager from private subnets through an interface endpoint so the traffic does not go to the internet.</li>
<li>Every secret read is recorded in CloudTrail for auditing.</li>
</ul>
<div class="box example"><b>🍰 Example: BanhNgon</b>
<p>The BanhNgon mobile app lets customers sign in with a phone number or Google through a Cognito user pool. API Gateway uses a Cognito authorizer to validate the JWT. When a customer uploads a photo of the birthday cake they want, the app exchanges the JWT for temporary credentials from an identity pool, with a role that only allows writing to the customer's own prefix in S3.</p>
<p>On the backend, the Aurora password is in Secrets Manager and rotates automatically. ECS tasks read the secret using their task role. There is no longer any .env file containing passwords.</p>
</div>

<div class="box exam"><b>🎯 What the exam asks</b><ul>
<li>"sign-up and sign-in for web/mobile users, social login" → <b>Cognito user pool</b></li>
<li>"mobile users need temporary AWS credentials to access S3/DynamoDB directly" → <b>Cognito identity pool</b></li>
<li>"store database credentials and rotate automatically" → <b>AWS Secrets Manager</b></li>
<li>"store configuration values, lowest cost, no rotation" → <b>Parameter Store</b></li>
<li>"no passwords for RDS MySQL/PostgreSQL connections" → <b>IAM database authentication</b></li>
<li>"custom token validation for API" → <b>Lambda authorizer</b></li>
<li>"authenticate users at the load balancer with corporate OIDC IdP" → <b>ALB authentication</b></li>
</ul></div>
`,summary:["A user pool authenticates users and returns JWTs; an identity pool exchanges tokens for temporary AWS credentials.","API Gateway: Cognito authorizer (least code), Lambda authorizer (custom logic), IAM (callers with AWS credentials), resource policy (restrict the source).","An ALB can authenticate users through Cognito or an OIDC IdP on an HTTPS listener.","Secrets Manager has automatic rotation and multi-Region replication; Parameter Store is for configuration, with standard parameters at no additional charge.","Prefer IAM roles for EC2, ECS, Lambda, and EKS: no access keys in code.","IAM database authentication uses tokens valid for 15 minutes for MariaDB, MySQL, and PostgreSQL on RDS.","Require IMDSv2 to protect instance role credentials."],terms:[["user pool","Cognito's user directory, handling sign-up and sign-in"],["identity pool","the Cognito component that issues temporary AWS credentials"],["authentication","verifying who you are"],["authorization","deciding what you are allowed to do"],["JSON Web Token (JWT)","a signed token that carries user information"],["Lambda authorizer","a Lambda function that decides whether an API call is allowed"],["secret rotation","replacing a secret with a new value on a schedule"],["hard-coded credentials","credentials written directly in source code"],["SecureString","a Parameter Store parameter type encrypted with KMS"],["task role","an IAM role that grants permissions to the containers in an ECS task"]]};
L.course["1-8"]={title:"Detection, audit, and compliance services: GuardDuty, Macie, Inspector, CloudTrail, Config",goals:["Match security services to use cases: threat detection, sensitive data, vulnerabilities, investigation","Distinguish CloudTrail (who did what) from AWS Config (how configuration changed)","Aggregate findings and remediate automatically with Security Hub, EventBridge, and Systems Manager","Use AWS Artifact, Config conformance packs, and Audit Manager to meet compliance requirements"],html:`
<h3>Quick map: which question, which service</h3>
<table>
<tr><th>Question to answer</th><th>Service</th></tr>
<tr><td>Is there suspicious behavior? Is any resource compromised?</td><td><b>Amazon GuardDuty</b></td></tr>
<tr><td>Which S3 buckets contain sensitive data (PII, card numbers)?</td><td><b>Amazon Macie</b></td></tr>
<tr><td>Which EC2 instances, container images, or Lambda functions have software vulnerabilities (CVEs)?</td><td><b>Amazon Inspector</b></td></tr>
<tr><td>What is the root cause of a finding, and what is it related to?</td><td><b>Amazon Detective</b></td></tr>
<tr><td>What is the overall security posture, with all findings in one place?</td><td><b>AWS Security Hub</b></td></tr>
<tr><td>Who called which API, when, and from where?</td><td><b>AWS CloudTrail</b></td></tr>
<tr><td>How has resource configuration changed, and does it follow the rules?</td><td><b>AWS Config</b></td></tr>
<tr><td>Need AWS SOC reports or ISO and PCI certifications?</td><td><b>AWS Artifact</b></td></tr>
</table>
<div class="box idea"><b>🧠 In plain terms</b>
<p>GuardDuty is an AI camera that raises an alarm when it sees a stranger. Macie is the person who searches the warehouse for confidential papers left lying around. Inspector is the locksmith who checks which door locks are outdated. Detective is the investigator who reconstructs the incident. Security Hub is the control room that collects every alarm. CloudTrail is the visitor log of who came in and out. Config is a series of photos of how each room was arranged over time.</p>
</div>

<h3>Amazon GuardDuty</h3>
<p>A <b>threat detection</b> service that continuously analyzes foundational data sources: <b>CloudTrail management events, VPC flow logs, and DNS logs</b>. You enable it with one action: no agents to install and no flow logs to turn on yourself. Optional protection plans extend it to S3, EKS, RDS, Lambda, and malware scanning.</p>
<ul>
<li>Typical findings: EC2 mining cryptocurrency, an instance communicating with a command-and-control server, a role's credentials used from an unusual location, API calls from a malicious IP address.</li>
<li>Many accounts: enable it for the whole organization through a delegated administrator.</li>
<li>Automatic response: finding → <b>Amazon EventBridge</b> → a Lambda function isolates the instance or SNS notifies the on-call team.</li>
</ul>

<h3>Amazon Macie</h3>
<p>A data security service that uses <b>machine learning and pattern matching</b> to discover <b>sensitive data in Amazon S3</b> (personal information, financial data, credentials) and evaluates buckets for encryption, public access, and external sharing. Macie serves <b>data classification</b>. Macie works only with S3: sensitive data in RDS or DynamoDB is not Macie's job.</p>

<h3>Amazon Inspector</h3>
<p>A <b>vulnerability management</b> service: it automatically discovers and continuously scans <b>EC2 instances, container images in Amazon ECR, and Lambda functions</b> for software vulnerabilities and unintended network exposure. For EC2, agent-based scanning requires instances managed by Systems Manager (SSM Agent); there is also an agentless scanning mode based on EBS snapshots.</p>
<div class="box trap"><b>⚠️ Common trap</b>
<p><b>Inspector</b> finds vulnerabilities that <i>could be exploited</i> (CVEs, exposed ports). <b>GuardDuty</b> finds signs of an attack <i>in progress</i>. <b>Macie</b> finds <i>sensitive data</i>. The exam often puts all three among the four options: read the keywords carefully: "vulnerabilities", "threats / malicious activity", "sensitive data / PII".</p>
</div>

<h3>Amazon Detective and AWS Security Hub</h3>
<ul>
<li><b>Amazon Detective</b>: helps analyze, investigate, and quickly identify the root cause of findings or suspicious activity by building a graph of relationships from logs. Used <b>after</b> GuardDuty raises an alarm.</li>
<li><b>AWS Security Hub</b> (AWS documentation now calls the security posture management part <b>AWS Security Hub CSPM</b>): collects findings from GuardDuty, Inspector, Macie, IAM Access Analyzer, Firewall Manager, and partners into one place and one format, and also runs automated checks against standards such as AWS Foundational Security Best Practices, CIS, and PCI DSS.</li>
</ul>

<h3>AWS CloudTrail: who did what</h3>
<ul>
<li><b>Event history</b>: available by default, keeps the last <b>90 days</b> of <b>management events</b> for each Region; you can view and download it but not change it.</li>
<li>To keep logs longer or record other event types: create a <b>trail</b> that delivers logs to S3 (and to CloudWatch Logs for alerting), or use CloudTrail Lake for SQL queries.</li>
<li><b>Management events</b>: administrative operations (creating, deleting, modifying resources). <b>Data events</b>: operations on data (S3 GetObject and PutObject, Lambda Invoke); they are high volume, so you must enable them explicitly. <b>Insights events</b>: detect unusual API call volumes.</li>
<li><b>Log file integrity validation</b>: determines whether a log file was modified, deleted, or unchanged after CloudTrail delivered it. Combine it with a bucket that uses Object Lock and a separate log account to prevent covering tracks.</li>
<li><b>Organization trail</b>: one trail for the management account and every member account.</li>
</ul>

<h3>AWS Config: how configuration changed</h3>
<ul>
<li>Records resource configurations, the relationships between them, and their <b>change history</b>.</li>
<li><b>Config rules</b> (managed, or custom with Lambda) evaluate whether resources are compliant, for example "EBS volumes must be encrypted", "security groups must not open port 22 to 0.0.0.0/0", "buckets must not be public".</li>
<li><b>Remediation</b>: automatically runs a Systems Manager Automation document to fix noncompliant resources.</li>
<li><b>Conformance packs</b>: rules and remediations packaged for a compliance framework and deployed across the organization. An <b>aggregator</b> collects results from many accounts and Regions.</li>
</ul>
<table>
<tr><th>Situation</th><th>CloudTrail</th><th>Config</th></tr>
<tr><td>"Who deleted the security group at 2 AM?"</td><td>✔</td><td></td></tr>
<tr><td>"What did this security group look like last week?"</td><td></td><td>✔</td></tr>
<tr><td>"Alert on unencrypted volumes and fix them automatically"</td><td></td><td>✔ (rule + remediation)</td></tr>
</table>

<h3>Compliance: mapping AWS technology to compliance requirements</h3>
<ul>
<li><b>AWS Artifact</b>: on-demand downloads of AWS security and compliance documents (SOC reports, ISO and PCI certifications) and management of agreements such as a BAA. This is the evidence for the "of the cloud" part.</li>
<li>You prove the "in the cloud" part: Config rules and conformance packs, standards in Security Hub, and AWS Audit Manager collecting evidence continuously.</li>
<li><b>Systems Manager Patch Manager</b>: patches operating systems on a schedule and reports patch compliance for the whole fleet.</li>
<li><b>AWS Trusted Advisor</b>: quick checks for common misconfigurations (wide-open security groups, MFA on the root user).</li>
</ul>
<div class="box example"><b>🍰 Example: BanhNgon</b>
<p>BanhNgon processes card payments, so it must comply with PCI DSS. Minh downloads the AWS PCI report from Artifact for the auditor. In the accounts, GuardDuty, Inspector, and Macie are enabled for the whole organization, and findings are collected in Security Hub in the Audit account. A Config rule that detects a bucket made public triggers an Automation document that closes it immediately. An organization trail records every API call to a bucket with Object Lock in the Log Archive account.</p>
</div>

<div class="box exam"><b>🎯 What the exam asks</b><ul>
<li>"detect compromised instances / unusual API activity / crypto mining" → <b>GuardDuty</b></li>
<li>"discover PII in S3 buckets" → <b>Macie</b></li>
<li>"scan EC2 and container images for software vulnerabilities" → <b>Inspector</b></li>
<li>"investigate root cause of a security finding" → <b>Detective</b></li>
<li>"single view of security findings across accounts" → <b>Security Hub</b></li>
<li>"who made this API call" → <b>CloudTrail</b>; "track configuration changes / evaluate compliance" → <b>AWS Config</b></li>
<li>"download AWS compliance reports (SOC, ISO)" → <b>AWS Artifact</b></li>
<li>"automatically remediate noncompliant resources" → <b>Config rule + Systems Manager Automation</b></li>
</ul></div>
`,summary:["GuardDuty detects threats from CloudTrail management events, VPC flow logs, and DNS logs; no agents needed.","Macie finds sensitive data in S3; Inspector scans EC2, ECR images, and Lambda for vulnerabilities.","Detective investigates root causes; Security Hub aggregates findings and scores against security standards.","CloudTrail answers who called which API; Event history keeps 90 days of management events, and for longer retention you create a trail to S3.","AWS Config records configuration history, evaluates with rules, and remediates automatically through Systems Manager Automation.","AWS Artifact provides AWS compliance reports; the customer's part is proven with Config, Security Hub, and Audit Manager.","Automatic response: finding → EventBridge → Lambda or SNS."],terms:[["threat detection","detecting threats that are in progress"],["finding","an alert generated by a security service"],["sensitive data discovery","finding sensitive data"],["PII","personally identifiable information"],["vulnerability","a software weakness that could be exploited"],["management events","events for administrative operations on resources"],["data events","events for operations on data (for example, reading and writing S3 objects)"],["log file integrity validation","checking whether CloudTrail logs have been modified"],["conformance pack","a set of Config rules packaged for a compliance framework"],["remediation","fixing noncompliant resources"],["security posture","the overall state of security"]]};
L.course["1-9"]={title:"Encryption and key management: AWS KMS, CloudHSM, ACM",goals:["Choose the right type of KMS key and understand envelope encryption","Write key access policies: key policies, IAM policies, grants, cross-account access","Choose at-rest encryption for S3, EBS, RDS, DynamoDB, and EFS, and handle unencrypted resources","Encrypt in transit with TLS and ACM; understand key rotation and certificate renewal"],html:`
<h3>The two states of data</h3>
<ul>
<li><b>Encryption at rest</b>: encrypting data while it is stored (on disk, in a bucket, in backups). The main tool: <b>AWS KMS</b>.</li>
<li><b>Encryption in transit</b>: encrypting data while it travels over the network. The main tool: <b>TLS</b> with certificates from <b>AWS Certificate Manager (ACM)</b>, or VPN and MACsec.</li>
</ul>
<div class="box idea"><b>🧠 In plain terms</b>
<p>KMS is like a safe that holds the master key, and the master key never leaves the safe. To lock a shipment, you ask the safe to make a sub-key (a data key), use the sub-key to lock the goods, and then store the sub-key, locked with the master key, right next to the shipment. That is <b>envelope encryption</b>.</p>
</div>

<h3>AWS KMS: types of keys</h3>
<table>
<tr><th>Type</th><th>Who creates and manages it</th><th>Key policy, auditing</th><th>Rotation</th></tr>
<tr><td><b>AWS owned key</b></td><td>AWS, shared across many accounts</td><td>You cannot see or manage it</td><td>AWS decides</td></tr>
<tr><td><b>AWS managed key</b> (<code>aws/s3</code>, <code>aws/ebs</code>…)</td><td>AWS creates it in your account for one service</td><td>You can view but not change the policy; recorded in CloudTrail</td><td>Automatic <b>every year</b>, cannot be turned off</td></tr>
<tr><td><b>Customer managed key</b></td><td>You</td><td>Full control: key policy, grants, enable and disable, deletion; recorded in CloudTrail</td><td>Automatic rotation is <b>optional</b> (365-day period by default), plus on-demand rotation</td></tr>
</table>
<ul>
<li>KMS keys are protected by HSMs validated under <b>FIPS 140-3 Security Level 3</b> and never leave KMS unencrypted.</li>
<li>When a key rotates, the KMS key remains <b>the same resource</b> (same ID and ARN), and KMS keeps every older version of the key material, so old data can still be decrypted and applications need no changes.</li>
<li>Automatic rotation is supported only for <b>symmetric encryption keys with key material generated by KMS</b>. Asymmetric keys, HMAC keys, and keys in a custom key store must be rotated manually (create a new key and move the alias).</li>
<li>Deleting a key: you must set a waiting period of <b>7 to 30 days</b> (30 by default), during which the deletion can be canceled. Once deleted, all data encrypted with that key is lost permanently. To pause use of a key, <b>disable</b> it.</li>
<li><b>Multi-Region keys</b>: keys with the same key ID and key material in multiple Regions, so you can encrypt in one Region and decrypt in another without re-encrypting. Used for DR and global applications. A regular KMS key belongs to only one Region.</li>
</ul>
<p>You need a customer managed key when the question says: "control / audit key usage", "rotate on our own schedule", "share encrypted data with another account", "disable the key immediately", "separate key administrators from key users".</p>

<h3>Key access policies</h3>
<ul>
<li>Every KMS key <b>must have a key policy</b>. No principal, not even the account's root user or the key's creator, has any permission on a key unless it is explicitly allowed in the key policy, an IAM policy, or a grant.</li>
<li>IAM policies <b>take effect only if the key policy allows it</b> (the default key policy delegates to the account, which is what makes IAM policies work).</li>
<li><b>Cross-account</b>: you need permissions in <b>the key's key policy</b> and in <b>an IAM policy in the external account</b>.</li>
<li><b>Grants</b>: give a principal or AWS service permission to use a key, usually temporarily (create, use, then retire). Integrated services such as EBS use grants.</li>
<li>Separation of duties: <b>key administrators</b> (manage the key, cannot use it to encrypt) and <b>key users</b> (Encrypt, Decrypt, GenerateDataKey).</li>
<li>The <code>kms:ViaService</code> condition: allows a key to be used only through a specific service (for example, only through S3).</li>
</ul>

<h3>AWS CloudHSM and custom key stores</h3>
<p><b>AWS CloudHSM</b> provides <b>single-tenant</b> HSMs (dedicated to you), validated at FIPS 140-2 or 140-3 level 3; you have full control over algorithms and keys, and AWS cannot access the keys. Choose it when regulations require <b>dedicated hardware</b>, self-managed HSMs, or standards such as PKCS #11. In exchange, you handle the cluster, HSM users, and backups yourself, so operations are heavier than KMS. To have a dedicated HSM while keeping the KMS integration with AWS services: create a KMS <b>custom key store</b> backed by a CloudHSM cluster.</p>
<table>
<tr><th>Keywords in the question</th><th>Choose</th></tr>
<tr><td>"least operational overhead", "integrated with AWS services", "audit key usage"</td><td>AWS KMS</td></tr>
<tr><td>"dedicated / single-tenant HSM", "full control of HSM"</td><td>AWS CloudHSM</td></tr>
<tr><td>"keys generated and stored on premises, imported"</td><td>KMS with imported key material</td></tr>
</table>

<h3>Encryption at rest on Amazon S3</h3>
<table>
<tr><th>Type</th><th>Key</th><th>Choose when</th></tr>
<tr><td><b>SSE-S3</b></td><td>Fully managed by S3</td><td>The default: since January 5, 2023, every new object is encrypted automatically at no additional charge</td></tr>
<tr><td><b>SSE-KMS</b></td><td>A KMS key (AWS managed or customer managed)</td><td>You need to audit key usage, control decrypt permissions separately, rotate on your own terms, or share across accounts</td></tr>
<tr><td><b>DSSE-KMS</b></td><td>KMS, two layers of encryption</td><td>Regulations require two layers of encryption</td></tr>
<tr><td><b>SSE-C</b></td><td>You send the key with each request; S3 does not store the key</td><td>You must keep the keys outside AWS but want S3 to perform the encryption. Since April 2026, SSE-C is disabled by default on new buckets</td></tr>
<tr><td><b>Client-side encryption</b></td><td>The application encrypts before uploading</td><td>AWS must never see the original data</td></tr>
</table>
<ul>
<li><b>S3 Bucket Keys</b>: reduce the number of calls S3 makes to KMS and can cut SSE-KMS request costs by up to 99%. Use them when an SSE-KMS bucket has a large volume of requests.</li>
<li>To enforce an encryption type: set default encryption on the bucket and use a bucket policy that denies PutObject when the encryption header is wrong.</li>
<li>To enforce HTTPS: a bucket policy that denies requests when <code>aws:SecureTransport</code> is false.</li>
</ul>

<h3>Encryption at rest in other services</h3>
<ul>
<li><b>EBS</b>: an encrypted volume protects data at rest on the volume, data moving between the instance and the volume, all snapshots created from the volume, and all volumes restored from those snapshots. <b>Encryption by default</b> is a per-Region setting that applies to <b>new</b> volumes and snapshot copies, not to existing volumes. For an unencrypted volume: snapshot → copy the snapshot with encryption enabled → create a new volume.</li>
<li><b>RDS</b>: you <b>cannot turn on encryption in place</b> for an existing DB instance. For an unencrypted instance: create a snapshot → copy it as an encrypted snapshot → restore it as a new instance. The RDS User Guide now also lists two ways with less downtime: a blue/green deployment, or an encrypted read replica <b>in the same Region</b> that you then promote (older study materials often say this is impossible). An encrypted instance cannot have an unencrypted read replica; a replica in another Region must use a KMS key from the destination Region.</li>
<li><b>DynamoDB</b>: all data is always encrypted at rest; choose an AWS owned key (the default), an AWS managed key, or a customer managed key.</li>
<li><b>EFS</b>: the encryption-at-rest setting cannot be changed after the file system is created; encryption in transit is enabled when mounting with the EFS mount helper (TLS).</li>
<li><b>Sharing encrypted snapshots</b> (EBS, RDS) with another account: the snapshot must be encrypted with a <b>customer managed key</b>, and you must also share that key; snapshots encrypted with the default AWS managed key cannot be shared. Encrypted snapshots cannot be made public.</li>
</ul>
<div class="box trap"><b>⚠️ Common trap</b>
<p>"Enable encryption on a running RDS instance" by modifying the instance: there is no such option. "Copy an encrypted snapshot to another Region": KMS keys are regional, so you must specify a key in the destination Region (or use a multi-Region key). "A user has s3:GetObject permission but gets AccessDenied on an SSE-KMS object": the user lacks <code>kms:Decrypt</code> on the key.</p>
</div>

<h3>Encryption in transit: TLS and AWS Certificate Manager</h3>
<ul>
<li><b>ACM</b> issues, stores, and deploys TLS certificates for integrated services: <b>Elastic Load Balancing, CloudFront, API Gateway</b>… ACM public certificates are free of charge.</li>
<li><b>Managed renewal</b>: ACM automatically renews the certificates it issues (with DNS validation, keeping the CNAME record in place is enough). ACM public certificates are currently valid for <b>198 days</b>, and ACM starts the renewal process 45 days before expiration.</li>
<li>Certificates <b>imported</b> from elsewhere: ACM <b>does not renew them automatically</b>; you must track the expiration date (ACM emits events through EventBridge, and there is a Config rule to check it) and import them again.</li>
<li>ACM certificates are <b>regional</b> resources. To use one with <b>CloudFront</b>, you must request or import it in <b>US East (N. Virginia)</b>; for an ALB, in the ALB's Region.</li>
<li>Internal certificates (private domain names, mTLS between microservices): <b>AWS Private CA</b>.</li>
<li>Where TLS terminates: an ALB or CloudFront decrypts (TLS termination) and can then re-encrypt to the backend; if you need end-to-end encryption with no decryption along the way, use an <b>NLB with a TCP listener</b> (passthrough) and put the certificate on the target machine.</li>
</ul>

<h3>Rotation: keys, secrets, certificates</h3>
<table>
<tr><th>Item</th><th>Mechanism</th></tr>
<tr><td>AWS managed key</td><td>Automatic every year</td></tr>
<tr><td>Customer managed key (symmetric, generated by KMS)</td><td>Enable automatic rotation or rotate on demand</td></tr>
<tr><td>Asymmetric keys, HMAC keys, custom key stores</td><td>Manual: create a new key and point the alias to it</td></tr>
<tr><td>Database passwords, API keys</td><td>Secrets Manager rotation</td></tr>
<tr><td>Certificates issued by ACM</td><td>Managed renewal</td></tr>
<tr><td>Imported certificates</td><td>Renew and import again yourself</td></tr>
<tr><td>IAM user access keys</td><td>Rotate them yourself; better yet, replace them with roles</td></tr>
</table>
<div class="box example"><b>🍰 Example: BanhNgon</b>
<p>BanhNgon's order data is in Aurora, encrypted with the customer managed key "banhngon-orders", with automatic rotation enabled. The key policy separates the security team (key administrators) from the application's role (Encrypt and Decrypt only). PDF invoices are stored in S3 with SSE-KMS and an S3 Bucket Key to reduce KMS charges. The website uses ACM certificates: one in N. Virginia for CloudFront and one in Singapore for the ALB, and both renew automatically.</p>
</div>

<div class="box exam"><b>🎯 What the exam asks</b><ul>
<li>"audit who used the encryption key / control rotation" → <b>SSE-KMS with a customer managed key</b></li>
<li>"encryption with no key management effort" → <b>SSE-S3</b> or an AWS managed key</li>
<li>"dedicated single-tenant HSM" → <b>AWS CloudHSM</b></li>
<li>"encrypt an existing unencrypted RDS DB / EBS volume" → <b>snapshot → encrypted copy → restore</b></li>
<li>"share encrypted snapshot with another account" → a customer managed key + share the key through the key policy</li>
<li>"HTTPS for ALB / CloudFront with automatic certificate renewal" → <b>ACM</b> (CloudFront: certificate in us-east-1)</li>
<li>"reduce KMS request costs for S3" → <b>S3 Bucket Key</b></li>
<li>"enforce HTTPS-only access to bucket" → a bucket policy with <code>aws:SecureTransport</code></li>
</ul></div>
`,summary:["A customer managed key gives full control (key policy, rotation, auditing, cross-account); an AWS managed key rotates every year and its policy cannot be changed.","Rotation keeps the key ID and retains old key material; automatic rotation is only for symmetric keys generated by KMS.","Key access requires the key policy to allow it; cross-account access needs both the key policy and an IAM policy in the other account.","Deleting a KMS key requires a 7 to 30 day wait; multi-Region keys let you decrypt in another Region without re-encrypting.","CloudHSM when you need a dedicated single-tenant HSM; KMS when you need low operations and built-in integration.","S3: SSE-S3 by default, SSE-KMS when you need key control and auditing, S3 Bucket Keys to reduce KMS charges.","Unencrypted RDS and EBS: snapshot → encrypted copy → restore; sharing encrypted snapshots requires a customer managed key.","ACM renews the certificates it issues but not imported certificates; CloudFront needs certificates in US East (N. Virginia)."],terms:[["encryption at rest","encrypting data while it is stored"],["envelope encryption","encrypting data with a data key, then encrypting the data key with a KMS key"],["customer managed key","a KMS key that you create and fully manage"],["AWS managed key","a KMS key that AWS creates in your account for one service"],["key policy","the resource-based policy of a KMS key"],["grant","a mechanism that gives permission to use a KMS key, usually temporarily"],["key rotation","replacing the key material with new material"],["key material","the actual secret bits used for encryption"],["single-tenant","dedicated to one customer"],["TLS termination","the point where TLS is decrypted (for example, at the load balancer)"],["managed renewal","ACM renewing certificates automatically"],["multi-Region key","a KMS key with copies that share the same key material in multiple Regions"]]};
L.course["1-10"]={title:"Data protection: S3 access, retention, backup, replication, and data governance",goals:["Design data access policies on S3: bucket policies, Block Public Access, access points, presigned URLs","Meet retention and deletion-protection requirements: Versioning, MFA delete, Object Lock, lifecycle","Design data backup and replication for recovery: AWS Backup, Vault Lock, S3 Replication, snapshots","Classify and govern data: Macie, tags, Lake Formation"],html:`
<h3>The four questions of data security</h3>
<p>Task 1.3 revolves around four questions: <b>who may access</b> the data (access and governance), <b>what kind</b> of data it is (classification), <b>how long it must be kept and whether it may be deleted</b> (retention), and <b>how to get it back if it is lost</b> (recovery). Encryption was covered in lesson 1-9.</p>

<h3>S3 access control</h3>
<table>
<tr><th>Tool</th><th>Used to</th></tr>
<tr><td><b>Bucket policy</b></td><td>The bucket's resource-based policy: grant cross-account access, enforce conditions (HTTPS, VPC endpoint, organization, encryption type)</td></tr>
<tr><td><b>IAM policy</b></td><td>Grant permissions to principals in the account</td></tr>
<tr><td><b>Block Public Access</b></td><td>A safety switch that overrides any public policy or ACL; can be set at the organization, account, bucket, and access point levels</td></tr>
<tr><td><b>Object Ownership</b></td><td>The default is Bucket owner enforced: <b>ACLs are disabled</b> and the bucket owner owns every object. AWS recommends keeping ACLs disabled</td></tr>
<tr><td><b>Access point</b></td><td>A named endpoint attached to a bucket, each with its own policy; can be restricted to accept requests only from one VPC. Suits a bucket shared by many applications</td></tr>
<tr><td><b>Presigned URL</b></td><td>Grants <b>time-limited</b> upload or download access to one object without changing the bucket policy; the URL uses the permissions of whoever created it</td></tr>
</table>
<ul>
<li>New buckets, access points, and objects <b>do not allow public access</b> by default.</li>
<li>Presigned URLs: created in the console, they are valid from 1 minute to 12 hours; with the CLI or SDKs, up to <b>7 days</b>. If created with temporary credentials, the URL stops working when the credentials expire.</li>
<li>Conditions commonly used in bucket policies: <code>aws:SecureTransport</code>, <code>aws:SourceVpce</code>, <code>aws:PrincipalOrgID</code>, <code>s3:x-amz-server-side-encryption</code>.</li>
</ul>
<div class="box idea"><b>🧠 In plain terms</b>
<p>A bucket policy is the set of rules posted on the warehouse door. Block Public Access is a barrier that says "never open the door to the street", whatever the rules say. A presigned URL is a one-time entry ticket with an expiry time, issued for exactly one item.</p>
</div>

<h3>Protection against deletion and changes: Versioning, MFA delete, Object Lock</h3>
<ul>
<li><b>S3 Versioning</b>: keeps every version. Deleting an object only adds a <b>delete marker</b>; older versions remain and can be restored. Once enabled, a bucket cannot return to an unversioned state; versioning can only be <b>suspended</b>.</li>
<li><b>MFA delete</b>: requires an extra MFA code to <b>permanently delete a version</b> or <b>change the versioning state</b>. Only the bucket owner using the <b>root account</b> can enable it.</li>
<li><b>S3 Object Lock</b>: a <b>WORM</b> (write once, read many) model that requires Versioning on the bucket; it can be enabled on existing buckets too.</li>
</ul>
<table>
<tr><th>Object Lock</th><th>Behavior</th></tr>
<tr><td><b>Compliance mode</b></td><td>During the retention period, <b>no one</b> can overwrite or delete a protected version, not even the root user; the retention period cannot be shortened</td></tr>
<tr><td><b>Governance mode</b></td><td>Ordinary users cannot delete; anyone with the special <code>s3:BypassGovernanceRetention</code> permission can bypass it</td></tr>
<tr><td><b>Legal hold</b></td><td>Protects like retention but has <b>no expiration date</b>; it stays until removed</td></tr>
</table>
<div class="box trap"><b>⚠️ Common trap</b>
<p>"Regulatory requirement: no one, including admins, may delete for 7 years" → Object Lock <b>compliance mode</b>. If the question allows "some admins to delete when needed" → governance mode. Versioning alone is not enough, because anyone with permission can still delete individual versions.</p>
</div>

<h3>Retention and lifecycle</h3>
<ul>
<li><b>S3 Lifecycle</b>: rules consist of <b>transition actions</b> (move objects to another storage class by age, for example to S3 Glacier Deep Archive for low-cost long-term storage) and <b>expiration actions</b> (delete when the retention period ends). For versioned buckets, add rules for noncurrent versions so you do not pay for old versions forever.</li>
<li>Log retention: set a retention period on CloudWatch Logs log groups; CloudTrail logs in S3 use lifecycle rules.</li>
<li>Databases: automated backup retention; DynamoDB TTL automatically deletes expired items.</li>
<li><b>Amazon Data Lifecycle Manager</b>: automatically creates and deletes EBS snapshots and AMIs on a schedule.</li>
</ul>

<h3>Data backup and recovery</h3>
<table>
<tr><th>Service</th><th>Recovery mechanism</th></tr>
<tr><td>Amazon RDS, Aurora</td><td>Automated backups with point-in-time recovery; retention set from <b>0 to 35 days</b> (0 disables it). Manual snapshots are kept until you delete them</td></tr>
<tr><td>DynamoDB</td><td>Point-in-time recovery: restore to any second within the last <b>35 days</b> at most; on-demand backups for long-term retention</td></tr>
<tr><td>EBS</td><td>Snapshots (incremental, stored in S3 managed by AWS); can be copied to other Regions and accounts</td></tr>
<tr><td>S3</td><td>Versioning, Replication, AWS Backup</td></tr>
<tr><td>Accidentally deleted EBS volumes, snapshots, or AMIs</td><td><b>Recycle Bin</b>: restore within the retention period you set</td></tr>
</table>
<p><b>AWS Backup</b> centralizes and automates data protection for many services (EBS, RDS, Aurora, DynamoDB, EFS, FSx, S3…) with <b>backup plans</b> (schedule, retention, lifecycle to cold storage). The points that score on the exam:</p>
<ul>
<li><b>Cross-Region copy</b> and <b>cross-account copy</b> within an organization: a copy in another account stays safe even if the main account is compromised (ransomware protection).</li>
<li>Organizations <b>backup policies</b>: apply backup plans to every account from one place.</li>
<li><b>AWS Backup Vault Lock</b>: WORM for backup vaults. <b>Compliance mode</b>: after the grace time (at least 3 days), the vault and the lock are immutable, and no user, not even AWS, can change or delete them. <b>Governance mode</b>: anyone with sufficient IAM permissions can remove the lock.</li>
</ul>

<h3>Data replication: S3 Replication</h3>
<ul>
<li><b>Cross-Region Replication (CRR)</b>: copies to a bucket in another Region, for DR, geographic distance compliance, and lower latency. <b>Same-Region Replication (SRR)</b>: aggregates logs or separates copies into another account in the same Region.</li>
<li>Both the source and destination buckets must have <b>Versioning enabled</b>. The destination bucket can belong to another account (change ownership of the replicas to the destination account for extra protection).</li>
<li>Replication applies only to <b>new objects</b> from when it is enabled; for existing objects, use <b>S3 Batch Replication</b>.</li>
<li><b>Delete markers are not replicated by default</b>, so deletions in the source do not automatically spread to the destination.</li>
<li><b>S3 Replication Time Control (S3 RTC)</b>: when you need a time commitment, it replicates most objects in seconds and has an SLA of <b>15 minutes</b>.</li>
<li>SSE-KMS objects: you must enable the option to replicate KMS-encrypted objects and specify a KMS key in the destination Region.</li>
</ul>
<p>Replication <b>does not replace backups</b>: data that is overwritten by mistake is replicated exactly as it is. Combine Versioning (go back to an older version) with Replication (protection against losing a Region).</p>

<h3>Data classification and governance</h3>
<ul>
<li><b>Data classification</b>: determine the sensitivity level (public, internal, confidential, restricted) and apply the matching controls. <b>Amazon Macie</b> automatically discovers sensitive data in S3; <b>tags</b> record classification labels that policies (ABAC), lifecycle rules, and reports can rely on.</li>
<li><b>AWS Lake Formation</b>: centralized permissions for a data lake on S3, down to <b>columns, rows, and cells</b>, applied to Athena, Redshift Spectrum, EMR, and Glue. Use it when "analysts may see only some columns".</li>
<li>Auditing data access: CloudTrail data events, S3 server access logs.</li>
<li>Monitoring configuration: IAM Access Analyzer for S3 (public or externally shared buckets), Config rules, Macie.</li>
</ul>
<div class="box example"><b>🍰 Example: BanhNgon</b>
<p>The law requires BanhNgon to keep electronic invoices for 10 years without changes or deletion. Minh configures the invoice bucket with Object Lock in compliance mode for 10 years, a lifecycle rule that moves objects to S3 Glacier Deep Archive after 1 year, and CRR to a second Region. The databases and EFS are backed up daily by AWS Backup and copied to a separate "Backup" account with Vault Lock. Customer profile photos are scanned by Macie every week; any bucket that contains national ID cards gets the "restricted" tag. The marketing team queries the data lake through Lake Formation and cannot see the phone number column.</p>
</div>

<div class="box exam"><b>🎯 What the exam asks</b><ul>
<li>"WORM / cannot be deleted by anyone including root for N years" → <b>S3 Object Lock compliance mode</b></li>
<li>"protect against accidental deletion, recover previous versions" → <b>S3 Versioning</b> (+ MFA delete)</li>
<li>"temporary access to a private object for an external user" → <b>presigned URL</b></li>
<li>"centralized backup across services and accounts" → <b>AWS Backup</b>; "immutable backups" → <b>Vault Lock</b></li>
<li>"replicate objects to another Region within a predictable time" → <b>CRR + S3 RTC</b></li>
<li>"column-level permissions on a data lake" → <b>Lake Formation</b></li>
<li>"ensure no bucket in the account can be made public" → <b>Block Public Access at the account level</b> (or the organization level)</li>
<li>"different access policies for many applications on one bucket" → <b>S3 access points</b></li>
</ul></div>
`,summary:["S3 is private by default with ACLs disabled; Block Public Access is a barrier that overrides public policies, set at the organization, account, or bucket level.","A presigned URL grants time-limited access to one object using its creator's permissions; up to 7 days with the CLI or SDKs.","Versioning protects against accidental deletion; MFA delete requires MFA for permanent deletion; Object Lock compliance mode blocks even the root user.","Lifecycle: transitions move objects between storage classes, expirations delete them when retention ends.","AWS Backup centralizes backups with cross-Region and cross-account copies; Vault Lock compliance mode makes backups immutable.","S3 Replication requires Versioning on both buckets, applies only to new objects, and does not replicate delete markers by default.","Macie classifies sensitive data in S3; Lake Formation grants permissions down to columns, rows, and cells in a data lake."],terms:[["data retention","keeping data for a required period"],["data classification","categorizing data by sensitivity"],["WORM","write once, read many: cannot be changed or deleted"],["legal hold","keeping an object indefinitely until the hold is removed"],["delete marker","a marker that indicates an object was deleted in a versioned bucket"],["presigned URL","a signed, time-limited URL for accessing one object"],["point-in-time recovery","restoring to any point within the retention window"],["backup vault","the container that stores AWS Backup recovery points"],["immutable","cannot be changed or deleted"],["cross-Region replication","replicating to another Region"],["fine-grained access control","detailed permissions (down to columns and rows)"],["data governance","managing who may use which data and how"]]};
})();
