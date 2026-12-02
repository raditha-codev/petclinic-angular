'use strict';

customElements.define('compodoc-menu', class extends HTMLElement {
    constructor() {
        super();
        this.isNormalMode = this.getAttribute('mode') === 'normal';
    }

    connectedCallback() {
        this.render(this.isNormalMode);
    }

    render(isNormalMode) {
        let tp = lithtml.html(`
        <nav>
            <ul class="list">
                <li class="title">
                    <a href="index.html" data-type="index-link">spring-petclinic-angular documentation</a>
                </li>

                <li class="divider"></li>
                ${ isNormalMode ? `<div id="book-search-input" role="search">
    <input type="text" placeholder="Type to search">
    <button type="button"
        class="search-input-clear"
        aria-label="Clear search"
        data-search-input-clear>&times;</button>
</div>
` : '' }
                <li class="chapter">
                    <a data-type="chapter-link" href="index.html"><span class="icon ion-ios-home"></span>Getting started</a>
                    <ul class="links">
                                <li class="link">
                                    <a href="overview.html" data-type="chapter-link">
                                        <span class="icon ion-ios-keypad"></span>Overview
                                    </a>
                                </li>

                            <li class="link">
                                <a href="index.html" data-type="chapter-link">
                                    <span class="icon ion-ios-paper"></span>
                                        README
                                </a>
                            </li>
                                <li class="link">
                                    <a href="architecture.html" data-type="chapter-link">
                                        <span class="icon ion-ios-git-branch"></span>Architecture
                                    </a>
                                </li>
                                <li class="link">
                                    <a href="dependencies.html" data-type="chapter-link">
                                        <span class="icon ion-ios-list"></span>Dependencies
                                    </a>
                                </li>
                                <li class="link">
                                    <a href="properties.html" data-type="chapter-link">
                                        <span class="icon ion-ios-apps"></span>Properties
                                    </a>
                                </li>

                    </ul>
                </li>
                    <li class="chapter">
                        <div class="simple menu-toggler" data-bs-toggle="collapse" ${ isNormalMode ? 'data-bs-target="#components-links"' :
                            'data-bs-target="#xs-components-links"' }>
                            <span class="icon ion-md-cog"></span>
                            <span>Components</span>
                            <span class="icon ion-ios-arrow-down"></span>
                        </div>
                        <ul class="links collapse " ${ isNormalMode ? 'id="components-links"' : 'id="xs-components-links"' }>
                            <li class="link">
                                <a href="components/AppComponent.html" data-type="entity-link" >AppComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/DummyComponent.html" data-type="entity-link" >DummyComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/OwnerAddComponent.html" data-type="entity-link" >OwnerAddComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/OwnerDetailComponent.html" data-type="entity-link" >OwnerDetailComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/OwnerEditComponent.html" data-type="entity-link" >OwnerEditComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/OwnerListComponent.html" data-type="entity-link" >OwnerListComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/PageNotFoundComponent.html" data-type="entity-link" >PageNotFoundComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/PetAddComponent.html" data-type="entity-link" >PetAddComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/PetEditComponent.html" data-type="entity-link" >PetEditComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/PetListComponent.html" data-type="entity-link" >PetListComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/PettypeAddComponent.html" data-type="entity-link" >PettypeAddComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/PettypeEditComponent.html" data-type="entity-link" >PettypeEditComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/PettypeListComponent.html" data-type="entity-link" >PettypeListComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/RouterOutletStubComponent.html" data-type="entity-link" >RouterOutletStubComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/SpecialtyAddComponent.html" data-type="entity-link" >SpecialtyAddComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/SpecialtyEditComponent.html" data-type="entity-link" >SpecialtyEditComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/SpecialtyListComponent.html" data-type="entity-link" >SpecialtyListComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/VetAddComponent.html" data-type="entity-link" >VetAddComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/VetEditComponent.html" data-type="entity-link" >VetEditComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/VetListComponent.html" data-type="entity-link" >VetListComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/VisitAddComponent.html" data-type="entity-link" >VisitAddComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/VisitEditComponent.html" data-type="entity-link" >VisitEditComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/VisitListComponent.html" data-type="entity-link" >VisitListComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/WelcomeComponent.html" data-type="entity-link" >WelcomeComponent</a>
                            </li>
                        </ul>
                    </li>
                        <li class="chapter">
                            <div class="simple menu-toggler" data-bs-toggle="collapse" ${ isNormalMode ? 'data-bs-target="#directives-links"' :
                                'data-bs-target="#xs-directives-links"' }>
                                <span class="icon ion-md-code-working"></span>
                                <span>Directives</span>
                                <span class="icon ion-ios-arrow-down"></span>
                            </div>
                            <ul class="links collapse " ${ isNormalMode ? 'id="directives-links"' : 'id="xs-directives-links"' }>
                                <li class="link">
                                    <a href="directives/RouterLinkStubDirective.html" data-type="entity-link" >RouterLinkStubDirective</a>
                                </li>
                            </ul>
                        </li>
                        <li class="chapter">
                            <div class="simple menu-toggler" data-bs-toggle="collapse" ${ isNormalMode ? 'data-bs-target="#injectables-links"' :
                                'data-bs-target="#xs-injectables-links"' }>
                                <span class="icon ion-md-arrow-round-down"></span>
                                <span>Injectables</span>
                                <span class="icon ion-ios-arrow-down"></span>
                            </div>
                            <ul class="links collapse " ${ isNormalMode ? 'id="injectables-links"' : 'id="xs-injectables-links"' }>
                                <li class="link">
                                    <a href="injectables/ActivatedRouteStub.html" data-type="entity-link" >ActivatedRouteStub</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/HttpErrorHandler.html" data-type="entity-link" >HttpErrorHandler</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/OwnerService.html" data-type="entity-link" >OwnerService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/PetService.html" data-type="entity-link" >PetService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/PetTypeService.html" data-type="entity-link" >PetTypeService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/RouterStub.html" data-type="entity-link" >RouterStub</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/SpecialtyService.html" data-type="entity-link" >SpecialtyService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/SpecResolver.html" data-type="entity-link" >SpecResolver</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/VetResolver.html" data-type="entity-link" >VetResolver</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/VetService.html" data-type="entity-link" >VetService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/VisitService.html" data-type="entity-link" >VisitService</a>
                                </li>
                            </ul>
                        </li>
                    <li class="chapter">
                        <div class="simple menu-toggler" data-bs-toggle="collapse" ${ isNormalMode ? 'data-bs-target="#interfaces-links"' :
                            'data-bs-target="#xs-interfaces-links"' }>
                            <span class="icon ion-md-information-circle-outline"></span>
                            <span>Interfaces</span>
                            <span class="icon ion-ios-arrow-down"></span>
                        </div>
                        <ul class="links collapse " ${ isNormalMode ? ' id="interfaces-links"' : 'id="xs-interfaces-links"' }>
                            <li class="link">
                                <a href="interfaces/Owner.html" data-type="entity-link" >Owner</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/Pet.html" data-type="entity-link" >Pet</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/PetType.html" data-type="entity-link" >PetType</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/Specialty.html" data-type="entity-link" >Specialty</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/Vet.html" data-type="entity-link" >Vet</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/Visit.html" data-type="entity-link" >Visit</a>
                            </li>
                        </ul>
                    </li>
                    <li class="chapter">
                        <div class="simple menu-toggler" data-bs-toggle="collapse" ${ isNormalMode ? 'data-bs-target="#miscellaneous-links"'
                            : 'data-bs-target="#xs-miscellaneous-links"' }>
                            <span class="icon ion-ios-cube"></span>
                            <span>Miscellaneous</span>
                            <span class="icon ion-ios-arrow-down"></span>
                        </div>
                        <ul class="links collapse " ${ isNormalMode ? 'id="miscellaneous-links"' : 'id="xs-miscellaneous-links"' }>
                            <li class="link">
                                <a href="miscellaneous/typealiases.html" data-type="entity-link">Type aliases</a>
                            </li>
                            <li class="link">
                                <a href="miscellaneous/variables.html" data-type="entity-link">Variables</a>
                            </li>
                        </ul>
                    </li>
                        <li class="chapter">
                            <a data-type="chapter-link" href="routes.html"><span class="icon ion-ios-git-branch"></span>Routes</a>
                        </li>
                    <li class="chapter">
                        <a data-type="chapter-link" href="coverage.html"><span class="icon ion-ios-stats"></span>Documentation coverage</a>
                    </li>
                    <li class="divider"></li>
                    <li class="copyright">
                        Documentation generated using <a href="https://compodoc.app/" target="_blank" rel="noopener noreferrer">
                            <img data-src="images/compodoc-vectorise.png" class="img-responsive" data-type="compodoc-logo">
                        </a>
                    </li>
            </ul>
        </nav>
        `);
        this.innerHTML = tp.strings;
    }
});
