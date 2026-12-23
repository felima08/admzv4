<script lang="ts">
  import { Card, Button } from "flowbite-svelte";
  import { goto } from "$app/navigation";
  import { EyeOutline, EyeSlashOutline } from "flowbite-svelte-icons";

  let usr = $state("");
  let pwd = $state("");
  let showPassword = $state(false);
  let loading = $state(false);
  let errorMsg = $state("");
  let usrFocused = $state(false);
  let usrTouched = $state(false);
  let pwdFocused = $state(false);
  let pwdTouched = $state(false);
  let pwdInput: HTMLInputElement;

  const showUsrError = $derived(usrTouched && !usr && !usrFocused);
  const showPwdError = $derived(pwdTouched && !pwd && !pwdFocused);

  async function handleLogin() {
    if (!usr || !pwd || loading) return;
    loading = true;
    errorMsg = "";
    try {
      const res  = await fetch("/login", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ usr, pwd })
      });
      const json = await res.json();
      if (json.success) {
        
        if (json.acessoIds) {
          localStorage.setItem('user_permissions', JSON.stringify(json.acessoIds));
        }
        await goto("/home");
      } else {
        errorMsg = json.message ?? "Usuário ou senha inválidos.";
      }
    } catch {
      errorMsg = "Erro de conexão. Tente novamente.";
    } finally {
      loading = false;
    }
  }
</script>

<div class="flex justify-center pt-12 sm:pt-20 bg-gray-50 min-h-full">
  <Card class="w-[320px] p-6 shadow-xl border border-gray-100 rounded-xl h-fit">
    <h2 class="mb-6 text-center text-[22px] font-medium text-gray-800">Acesso ao Sistema</h2>

    <div class="flex flex-col gap-6">
      <div class="relative pt-2">
        <input
          type="text"
          id="usr"
          bind:value={usr}
          placeholder=" "
          autocomplete="username"
          class="peer block w-full border-t-0 border-x-0 border-b bg-transparent px-0 pt-2 pb-1 text-[13px] text-gray-900 focus:outline-none focus:ring-0
                 {showUsrError ? 'border-red-400' : usrFocused ? 'border-gray-400' : 'border-gray-300'}"
          onfocus={() => usrFocused = true}
          onblur={() => { usrFocused = false; usrTouched = true; }}
          onkeydown={(e) => { if (e.key === 'Enter') { e.preventDefault(); pwdInput?.focus(); } }}
        />
        <label
          for="usr"
          class="pointer-events-none absolute left-0 transition-all duration-200
                 {usr || usrFocused ? '-top-2.5 text-[11px]' : 'top-5 text-[14px]'}
                 {showUsrError ? 'text-red-500' : usrFocused ? 'text-gray-900' : 'text-gray-600'}"
        >
          Usuário <span class="transition-colors duration-200 {usrFocused && !showUsrError ? 'text-green-500' : ''}">*</span>
        </label>
      </div>

      <div class="relative pt-2">
        <input
          type={showPassword ? "text" : "password"}
          id="pwd"
          bind:this={pwdInput}
          bind:value={pwd}
          placeholder=" "
          autocomplete="current-password"
          class="peer block w-full border-t-0 border-x-0 border-b bg-transparent px-0 pt-2 pb-1 text-[13px] text-gray-900 focus:outline-none focus:ring-0
                 {showPwdError ? 'border-red-400' : pwdFocused ? 'border-gray-400' : 'border-gray-300'}"
          onfocus={() => pwdFocused = true}
          onblur={() => { pwdFocused = false; pwdTouched = true; }}
          onkeydown={(e) => { if (e.key === 'Enter') handleLogin(); }}
        />
        <label
          for="pwd"
          class="pointer-events-none absolute left-0 transition-all duration-200
                 {pwd || pwdFocused ? '-top-2.5 text-[11px]' : 'top-5 text-[14px]'}
                 {showPwdError ? 'text-red-500' : pwdFocused ? 'text-gray-900' : 'text-gray-600'}"
        >
          Senha <span class="transition-colors duration-200 {pwdFocused && !showPwdError ? 'text-green-500' : ''}">*</span>
        </label>

        <button
          type="button"
          class="absolute right-0 bottom-1.5 text-gray-700 hover:text-black cursor-pointer"
          onclick={() => showPassword = !showPassword}
        >
          {#if showPassword}<EyeOutline size="md"/>{:else}<EyeSlashOutline size="md"/>{/if}
        </button>
      </div>

      {#if errorMsg}
        <p class="text-xs text-red-600 text-center -mt-2">{errorMsg}</p>
      {/if}

      <div class="mt-4 flex justify-center">
        <Button
          type="button"
          disabled={loading}
          onclick={handleLogin}
          class="w-full bg-black hover:bg-[#333] text-white py-2 px-5 rounded-[10px] shadow-sm transition-all duration-500 ease-in-out cursor-pointer"
        >
          {loading ? "..." : "Acessar"}
        </Button>
      </div>
    </div>
  </Card>
</div>