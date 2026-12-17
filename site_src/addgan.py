import re
p='t_deriv.html'
s=open(p).read()
if 'id="gan-jsd"' in s: raise SystemExit('already')
new=r'''<details class="ans" id="gan-jsd"><summary>4b · From D* to the JSD result: why V(G,D*) = −ln 4 + 2·JSD <span class="pill">beyond slides</span></summary><div class="body">
<div class="step"><span class="n">1</span><div><b>Substitute D*.</b> Using \(D^*=\dfrac{p_{\text{data}}}{p_{\text{data}}+p_g}\) and \(1-D^*=\dfrac{p_g}{p_{\text{data}}+p_g}\):
$$V(G,D^*)=\int p_{\text{data}}\ln\frac{p_{\text{data}}}{p_{\text{data}}+p_g}\,dx+\int p_g\ln\frac{p_g}{p_{\text{data}}+p_g}\,dx$$</div></div>
<div class="step"><span class="n">2</span><div><b>Introduce the mixture</b> \(m=\dfrac{p_{\text{data}}+p_g}{2}\). Then \(p_{\text{data}}+p_g=2m\), so
$$\ln\frac{p_{\text{data}}}{p_{\text{data}}+p_g}=\ln\frac{p_{\text{data}}}{m}-\ln2,\qquad \ln\frac{p_g}{p_{\text{data}}+p_g}=\ln\frac{p_g}{m}-\ln2$$</div></div>
<div class="step"><span class="n">3</span><div><b>Collect terms.</b> Each density integrates to 1, so the \(-\ln2\) parts add to \(-2\ln2=-\ln4\):
$$V=-\ln4+\mathrm{KL}(p_{\text{data}}\,\|\,m)+\mathrm{KL}(p_g\,\|\,m)$$</div></div>
<div class="step"><span class="n">4</span><div><b>Recognise JSD.</b> \(\mathrm{JSD}(p\|q)=\tfrac12\mathrm{KL}(p\|m)+\tfrac12\mathrm{KL}(q\|m)\), so the two KL terms equal \(2\,\mathrm{JSD}\):
$$V(G,D^*)=-\ln4+2\,\mathrm{JSD}\big(p_{\text{data}}\,\|\,p_g\big)$$</div></div>
<div class="step"><span class="n">5</span><div><b>Global minimum.</b> \(\mathrm{JSD}\ge0\), and \(=0\) only when \(p_g=p_{\text{data}}\). So G's best possible value is \(-\ln4\), reached exactly when the generator matches the data distribution.</div></div>
<div class="result"><b>Result.</b> Training G against the best D is the same as minimising the Jensen–Shannon divergence between generated and real data.</div>
</div></details>

<details class="ans" id="gan-train"><summary>4c · The training loop: minibatch gradients, D then G <span class="pill">beyond slides</span></summary><div class="body">
<div class="step"><span class="n">1</span><div><b>Estimate the expectations</b> with a minibatch of \(m\) real samples \(x_i\) and \(m\) noise vectors \(z_i\):
$$V\approx\frac1m\sum_{i=1}^m\Big[\ln D(x_i)+\ln\big(1-D(G(z_i))\big)\Big]$$</div></div>
<div class="step"><span class="n">2</span><div><b>Discriminator step</b> (repeat \(k\) times, G frozen): <b>ascend</b> the gradient
$$\theta_D\leftarrow\theta_D+\eta\,\nabla_{\theta_D}\frac1m\sum_i\Big[\ln D(x_i)+\ln\big(1-D(G(z_i))\big)\Big]$$
Equivalently, descend \(L_D=-V\).</div></div>
<div class="step"><span class="n">3</span><div><b>Generator step</b> (D frozen, fresh noise): <b>descend</b>
$$\theta_G\leftarrow\theta_G-\eta\,\nabla_{\theta_G}\frac1m\sum_i\ln\big(1-D(G(z_i))\big)$$
In practice use the non-saturating form \(\theta_G\leftarrow\theta_G-\eta\,\nabla_{\theta_G}\frac1m\sum_i\big[-\ln D(G(z_i))\big]\).</div></div>
<div class="step"><span class="n">4</span><div><b>Repeat</b> alternating. The real-data term \(\ln D(x)\) has no \(\theta_G\), so it drops out of G's gradient.</div></div>
<div class="result"><b>Result.</b> Alternate: ascend V in \(\theta_D\) (k steps), then descend in \(\theta_G\) (1 step).</div>
</div></details>

<details class="ans" id="gan-sat"><summary>4d · Why the original G loss vanishes and the non-saturating loss fixes it (gradient proof) <span class="pill">beyond slides</span></summary><div class="body">
<div class="step"><span class="n">1</span><div><b>Write D as a sigmoid</b> of its logit \(a\): \(D(G(z))=\sigma(a)\), with \(\sigma'(a)=\sigma(a)\big(1-\sigma(a)\big)\).</div></div>
<div class="step"><span class="n">2</span><div><b>Original (saturating) loss</b> \(L_{sat}=\ln\big(1-\sigma(a)\big)\):
$$\frac{\partial L_{sat}}{\partial a}=\frac{-\sigma(a)\big(1-\sigma(a)\big)}{1-\sigma(a)}=-\sigma(a)=-D(G(z))$$
When D easily rejects fakes (\(D(G(z))\approx0\)), this gradient is \(\approx0\): G gets almost no learning signal.</div></div>
<div class="step"><span class="n">3</span><div><b>Non-saturating loss</b> \(L_{ns}=-\ln\sigma(a)\):
$$\frac{\partial L_{ns}}{\partial a}=-\frac{\sigma(a)\big(1-\sigma(a)\big)}{\sigma(a)}=-\big(1-D(G(z))\big)$$
When \(D(G(z))\approx0\) this is \(\approx-1\): a strong signal exactly when G is weakest.</div></div>
<div class="step"><span class="n">4</span><div><b>Numbers.</b> Early training \(D(G(z))=0.01\): saturating gradient magnitude \(0.01\), non-saturating \(0.99\). At \(D(G(z))=0.3\) (Assignment 2): \(0.3\) vs \(0.7\).</div></div>
<div class="step"><span class="n">5</span><div><b>Gradient reaches G through D.</b> Chain rule, with D's weights frozen:
$$\frac{\partial L}{\partial\theta_G}=\frac{\partial L}{\partial a}\cdot\frac{\partial a}{\partial G(z)}\cdot\frac{\partial G(z)}{\partial\theta_G}$$</div></div>
<div class="result"><b>Result.</b> Both losses push in the same direction (make D(G(z)) larger), but only \(-\ln D(G(z))\) keeps a strong gradient early on.</div>
</div></details>

'''
key='<details class="ans"><summary>5 · "GANs by hand"'
assert s.count(key)==1
s=s.replace(key,new+key)
# add to TOC wording unaffected
open(p,'w').write(s)
